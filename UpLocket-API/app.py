from flask import Flask, request, jsonify
from flask_cors import CORS
from auth import Auth
from api import LocketAPI
from config import SUBSCRIPTION_IDS
import json
import time
import requests
import queue
import threading
import uuid
from datetime import datetime
import dotenv
import os

app = Flask(__name__)
CORS(app)
dotenv.load_dotenv()

auth = Auth(os.getenv("EMAIL"), os.getenv("PASSWORD"))
try:
    token = auth.get_token()
    api = LocketAPI(token)
except Exception as e:
    print(f"Init error: {e}")
    api = None


def refresh_api_token():
    global api
    try:
        api = LocketAPI(auth.create_token())
        return True
    except:
        return False


def call_api(func, *args):
    try:
        return func(*args)
    except Exception as e:
        if "401" in str(e) or "Unauthenticated" in str(e):
            if refresh_api_token():
                return func(*args)
        raise


def send_telegram_notification(username, uid, product_id, raw_json):
    bot_token = os.getenv("TELEGRAM_BOT_TOKEN", "")
    chat_id = os.getenv("TELEGRAM_CHAT_ID", "")
    if not bot_token or not chat_id:
        return
    gold_info = json.dumps(raw_json.get("subscriber", {}).get("entitlements", {}).get("Gold", {}), indent=2)
    message = (
        f"✅ <b>Locket Gold Unlocked!</b>\n\n"
        f"👤 <b>User:</b> {username} ({uid})\n"
        f"⏰ <b>Time:</b> {time.strftime('%Y-%m-%d %H:%M:%S')}\n\n"
        f"<b>Info:</b>\n<pre>{gold_info}</pre>"
    )
    try:
        requests.post(f"https://api.telegram.org/bot{bot_token}/sendMessage",
                      json={"chat_id": chat_id, "text": message, "parse_mode": "HTML"})
    except:
        pass


class QueueManager:
    def __init__(self):
        self.queue = queue.Queue()
        self.lock = threading.Lock()
        self.client_requests = {}
        self.current_processing = None
        self.last_success_time = None
        self.worker_thread = threading.Thread(target=self._process_queue, daemon=True)
        self.worker_thread.start()

    def add_to_queue(self, username):
        client_id = str(uuid.uuid4())
        with self.lock:
            self.client_requests[client_id] = {
                "username": username,
                "status": "waiting",
                "result": None,
                "error": None,
                "added_at": datetime.now(),
                "started_at": None,
                "completed_at": None,
            }
        self.queue.put(client_id)
        return client_id

    def get_status(self, client_id):
        with self.lock:
            if client_id not in self.client_requests:
                return None
            data = self.client_requests[client_id].copy()
            position = self._get_position(client_id)
            total = self.queue.qsize() + (1 if self.current_processing and self.current_processing != client_id else 0)
            
            estimated_time = 0
            if data["status"] == "waiting":
                base_wait = max(0, position - 1) * 210
                first_item_wait = 0
                if self.last_success_time:
                    elapsed = (datetime.now() - self.last_success_time).total_seconds()
                    if elapsed < 210:
                        first_item_wait = 210 - elapsed
                estimated_time = int(base_wait + first_item_wait)

            return {
                "client_id": client_id,
                "status": data["status"],
                "position": position,
                "total_queue": total,
                "estimated_time": estimated_time,
                "result": data["result"],
                "error": data["error"],
            }

    def _get_position(self, client_id):
        if self.current_processing == client_id:
            return 0
        queue_list = list(self.queue.queue)
        if client_id in queue_list:
            return queue_list.index(client_id) + 1
        return 0

    def _process_queue(self):
        while True:
            try:
                # Wait if needed BEFORE processing the next item
                if self.last_success_time:
                    elapsed = (datetime.now() - self.last_success_time).total_seconds()
                    if elapsed < 210:
                        time.sleep(210 - elapsed)

                client_id = self.queue.get(timeout=1)
                with self.lock:
                    if client_id not in self.client_requests:
                        self.queue.task_done()
                        continue
                    self.current_processing = client_id
                    self.client_requests[client_id]["status"] = "processing"
                    self.client_requests[client_id]["started_at"] = datetime.now()

                self._process_request(client_id)

                with self.lock:
                    self.current_processing = None
                    if client_id in self.client_requests:
                        self.client_requests[client_id]["completed_at"] = datetime.now()
                self.queue.task_done()
            except queue.Empty:
                continue
            except Exception as e:
                print(f"Queue error: {e}")
                with self.lock:
                    self.current_processing = None

    def _process_request(self, client_id):
        global api
        try:
            with self.lock:
                username = self.client_requests[client_id]["username"]

            print(f"[Queue] Processing: {username}")

            if not api:
                if not refresh_api_token():
                    raise Exception("API not initialized and could not refresh")

            # Try with current token, refresh on 401
            try:
                account_info = api.getUserByUsername(username)
            except Exception as e:
                if "401" in str(e) or "Unauthenticated" in str(e):
                    print(f"[Queue] Token expired, refreshing...")
                    if refresh_api_token():
                        account_info = api.getUserByUsername(username)
                    else:
                        raise Exception("Failed to refresh API token")
                else:
                    raise

            if not account_info or "result" not in account_info:
                raise Exception(f"User '{username}' not found")

            user_data = account_info.get("result", {}).get("data")
            uid = user_data.get("uid") if user_data else None
            if not uid:
                raise Exception(f"UID not found for '{username}'")

            print(f"[*] UID: {uid}")
            restore_result = api.restorePurchase(uid)

            gold = restore_result.get("subscriber", {}).get("entitlements", {}).get("Gold", {})
            if gold.get("product_identifier") in SUBSCRIPTION_IDS:
                print(f"[SUCCESS] Gold activated for {username}")
                send_telegram_notification(username, uid, gold.get("product_identifier"), restore_result)
                with self.lock:
                    self.client_requests[client_id]["status"] = "completed"
                    self.last_success_time = datetime.now()
                    self.client_requests[client_id]["result"] = {
                        "success": True,
                        "msg": f"Purchase {gold.get('product_identifier')} for {username} successfully!",
                    }
            else:
                raise Exception(f"Gold entitlement not found for {username}")

        except Exception as e:
            print(f"[ERROR] {client_id}: {e}")
            with self.lock:
                self.client_requests[client_id]["status"] = "error"
                self.client_requests[client_id]["error"] = str(e)


queue_manager = QueueManager()


@app.route("/")
def index():
    return {"status": "ok", "service": "Locket Gold VPS API"}


@app.route("/api/resolve", methods=["POST"])
def resolve_user():
    if not api:
        return jsonify({"success": False, "error": "API not initialized"}), 500
    data = request.json or {}
    username = data.get("username", "").strip()
    if not username or len(username) < 2:
        return jsonify({"success": False, "error": "Username không hợp lệ"}), 400
    try:
        account_info = call_api(api.getUserByUsername, username)
        if not account_info or "result" not in account_info:
            return jsonify({"success": False, "error": "Không tìm thấy user"}), 404
        user_data = account_info.get("result", {}).get("data")
        if not user_data:
            return jsonify({"success": False, "error": "Không tìm thấy user"}), 404
        return jsonify({
            "success": True,
            "uid": user_data.get("uid"),
            "username": user_data.get("username", username),
            "display_name": f"{user_data.get('first_name', '')} {user_data.get('last_name', '')}".strip(),
            "first_name": user_data.get("first_name", ""),
            "last_name": user_data.get("last_name", ""),
            "profile_picture_url": user_data.get("profile_picture_url", ""),
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/check", methods=["POST"])
def check_gold():
    if not api:
        return jsonify({"success": False, "error": "API not initialized"}), 500
    data = request.json or {}
    uid = data.get("uid", "").strip()
    if not uid:
        return jsonify({"success": False, "error": "UID is required"}), 400
    try:
        status_data = api.checkStatus(uid)
        gold = status_data.get("subscriber", {}).get("entitlements", {}).get("Gold", {})
        return jsonify({
            "success": True,
            "active": bool(gold and gold.get("product_identifier")),
            "expires_date": gold.get("expires_date") if gold else None,
            "product_identifier": gold.get("product_identifier") if gold else None,
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/upgrade", methods=["POST"])
def upgrade_gold():
    if request.headers.get("X-Internal-Key") != "LocketOnionSecret2026":
        return jsonify({"success": False, "error": "Unauthorized"}), 403
        
    data = request.json or {}
    username = data.get("username", "").strip()
    if not username:
        return jsonify({"success": False, "error": "Username is required"}), 400
    try:
        client_id = queue_manager.add_to_queue(username)
        status = queue_manager.get_status(client_id)
        return jsonify({
            "success": True,
            "client_id": client_id,
            "position": status["position"],
            "total_queue": status["total_queue"],
            "estimated_time": status["estimated_time"],
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@app.route("/api/queue/status", methods=["POST"])
def queue_status():
    data = request.json or {}
    client_id = data.get("client_id")
    if not client_id:
        return jsonify({"success": False, "error": "client_id is required"}), 400
    status = queue_manager.get_status(client_id)
    if status is None:
        return jsonify({"success": False, "error": "Client ID not found"}), 404
    return jsonify({"success": True, **status})


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
