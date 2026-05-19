import json
import requests
from curl_cffi import requests as cffi_requests
import time
from config import TOKEN_SETS, REVENUECAT_HEADERS


class LocketAPI:
    def __init__(self, token):
        self.token = token
        self.headers = {
            "Accept": "*/*",
            "Accept-Language": "vi-VN,vi;q=0.9,en-GB;q=0.8,en;q=0.7",
            "Authorization": f"Bearer {self.token}",
            "Connection": "keep-alive",
            "Content-Type": "application/json",
            "X-Client-Version": "iOS/FirebaseSDK/10.23.1/FirebaseCore-iOS",
            "X-Firebase-GMPID": "1:641029076083:ios:cc8eb46290d69b234fa606",
            "X-Ios-Bundle-Identifier": "com.locket.Locket",
            "User-Agent": "Locket/2.32.2 (iPhone; iOS 16.3; Scale/3.00)",
        }

    def getUserByUsername(self, username):
        if not username:
            raise ValueError("Username is required")
        response = cffi_requests.post(
            "https://api.locketcamera.com/getUserByUsername",
            headers=self.headers,
            json={"data": {"username": username}},
            impersonate="safari_ios",
            timeout=10
        )
        if response.ok:
            return response.json()
        raise Exception(f"API error {response.status_code}: {response.text}")

    def restorePurchase(self, uid, token_index=0):
        url = "https://api.revenuecat.com/v1/receipts"
        token_set = TOKEN_SETS[token_index]

        payload = {
            "initiation_source": "restore",
            "app_user_id": uid,
            "is_restore": True,
            "observer_mode": False,
            "attributes": {
                "$attConsentStatus": {
                    "value": "authorized",
                    "updated_at_ms": int(time.time() * 1000)
                }
            },
            "fetch_token": token_set["fetch_token"],
            "app_transaction": token_set.get("app_transaction", ""),
        }

        headers = REVENUECAT_HEADERS.copy()
        headers["Content-Length"] = str(len(json.dumps(payload)))
        headers["X-Is-Sandbox"] = str(token_set["is_sandbox"]).lower()
        if token_set.get("hash_params"):
            headers["X-Post-Params-Hash"] = token_set["hash_params"]
        if token_set.get("hash_headers"):
            headers["X-Headers-Hash"] = token_set["hash_headers"]

        print(f"[*] Target: {uid} | Token: {token_set['name']}")

        for attempt in range(5):
            try:
                print(f"[>] Attempt {attempt+1}/5: Sending Receipt...")
                response = requests.post(url, headers=headers, json=payload, timeout=15)

                if response.status_code == 200:
                    print("[+] HTTP 200 OK. Verifying...")
                    status = self.checkStatus(uid)
                    gold = status.get("subscriber", {}).get("entitlements", {}).get("Gold", {})
                    if gold and gold.get("expires_date"):
                        print("[SUCCESS] Gold Active!")
                        return status

                    time.sleep(2)
                    status = self.checkStatus(uid)
                    gold = status.get("subscriber", {}).get("entitlements", {}).get("Gold", {})
                    if gold and gold.get("expires_date"):
                        print("[SUCCESS] Gold Active after delay.")
                        return status
                    raise Exception("Receipt accepted but no Gold entitlement")

                elif response.status_code == 529:
                    print("[!] Server Busy (529). Cooldown 2s...")
                    time.sleep(2)
                    continue
                else:
                    msg = str(response.status_code)
                    try:
                        msg = response.json().get("message", msg)
                    except:
                        pass
                    raise Exception(f"Rejected: {msg}")

            except Exception as e:
                print(f"[!] Error: {e}")
                if attempt == 4:
                    raise
                time.sleep(2)

        raise Exception("Failed after 5 retries")

    def checkStatus(self, uid):
        headers = {
            "Authorization": "Bearer appl_JngFETzdodyLmCREOlwTUtXdQik",
            "Content-Type": "application/json",
            "X-Platform": "iOS",
            "X-Client-Bundle-ID": "com.locket.Locket",
            "User-Agent": "Locket/2 CFNetwork/3860.400.51 Darwin/25.3.0",
        }
        response = requests.get(f"https://api.revenuecat.com/v1/subscribers/{uid}", headers=headers)
        if response.ok:
            return response.json()
        raise Exception(f"API error {response.status_code}: {response.text}")
