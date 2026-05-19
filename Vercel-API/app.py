from flask import Flask, request, jsonify
from flask_cors import CORS
from auth import Auth
from api import LocketAPI
import os
import dotenv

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


def refresh_token():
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
            if refresh_token():
                return func(*args)
        raise


@app.route("/")
def index():
    return jsonify({"status": "ok", "service": "Locket Check API"})


@app.route("/api/resolve")
def resolve_user():
    if not api:
        return jsonify({"success": False, "error": "API not initialized"}), 500

    username = request.args.get("username", "").strip()
    if not username or len(username) < 2:
        return jsonify({"success": False, "error": "Username không hợp lệ"}), 400

    try:
        account_info = call_api(api.getUserByUsername, username)
        if not account_info or "result" not in account_info:
            return jsonify({"success": False, "error": "Không tìm thấy user Locket"}), 404

        user_data = account_info.get("result", {}).get("data")
        if not user_data:
            return jsonify({"success": False, "error": "Không tìm thấy user Locket"}), 404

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


@app.route("/api/check")
def check_gold():
    if not api:
        return jsonify({"success": False, "error": "API not initialized"}), 500

    uid = request.args.get("uid", "").strip()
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


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
