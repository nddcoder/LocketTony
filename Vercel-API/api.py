import requests
from curl_cffi import requests as cffi_requests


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
