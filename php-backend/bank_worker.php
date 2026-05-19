<?php
// php-backend/bank_worker.php
require_once __DIR__ . '/Core/Database.php';
require_once __DIR__ . '/Config.php';

echo "Starting Bank Auto-Verify Worker...\n";

while (true) {
    try {
        $db = Database::getInstance();
        
        // Find if there are any PENDING orders or deposits
        $stmtOrder = $db->query("SELECT * FROM orders WHERE status = 'PENDING'");
        $pendingOrders = $stmtOrder->fetchAll();
        
        $stmtDep = $db->query("SELECT * FROM deposits WHERE status = 'PENDING'");
        $pendingDeposits = $stmtDep->fetchAll();
        
        if (count($pendingOrders) > 0 || count($pendingDeposits) > 0) {
            echo "[" . date('Y-m-d H:i:s') . "] Found " . count($pendingOrders) . " pending orders, " . count($pendingDeposits) . " pending deposits. Fetching DVSTEAM...\n";
            
            $token = Config::get('DVSTEAM_MB_TOKEN');
            if (!$token) {
                echo "Error: DVSTEAM_MB_TOKEN is empty\n";
                sleep(10);
                continue;
            }

            $ch = curl_init('https://api.dvsteam.vn/api/historymbbank/' . $token);
            curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
            curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, false);
            curl_setopt($ch, CURLOPT_TIMEOUT, 10);
            $response = curl_exec($ch);
            curl_close($ch);

            $data = json_decode($response, true);
            
            if (isset($data['TranList']) && is_array($data['TranList'])) {
                foreach ($data['TranList'] as $tx) {
                    $credit = isset($tx['creditAmount']) ? (float)$tx['creditAmount'] : (isset($tx['amount']) ? (float)$tx['amount'] : 0);
                    $desc = isset($tx['description']) ? strtolower($tx['description']) : (isset($tx['content']) ? strtolower($tx['content']) : '');
                    $cleanDesc = preg_replace('/[^a-z0-9]/', '', $desc);
                    
                    if ($credit > 0) {
                        // Check orders
                        foreach ($pendingOrders as $order) {
                            $cleanExpected = preg_replace('/[^a-z0-9]/', '', 'locketonion' . strtolower($order['order_code']));
                            if ($credit >= (float)$order['amount'] && strpos($cleanDesc, $cleanExpected) !== false) {
                                echo "Matched Order: " . $order['order_code'] . "\n";
                                $paidAt = date('Y-m-d H:i:s');
                                $stmt = $db->prepare("UPDATE orders SET status='PAID', paid_at=? WHERE id=?");
                                $stmt->execute([$paidAt, $order['id']]);
                            }
                        }
                        
                        // Check deposits
                        foreach ($pendingDeposits as $deposit) {
                            $cleanExpected = preg_replace('/[^a-z0-9]/', '', 'locketonion' . strtolower($deposit['deposit_code']));
                            if ($credit >= (float)$deposit['amount'] && strpos($cleanDesc, $cleanExpected) !== false) {
                                echo "Matched Deposit: " . $deposit['deposit_code'] . "\n";
                                $db->beginTransaction();
                                try {
                                    $stmtLock = $db->prepare("SELECT id, status FROM deposits WHERE id = ? FOR UPDATE");
                                    $stmtLock->execute([$deposit['id']]);
                                    $lockedDep = $stmtLock->fetch();
                                    
                                    if ($lockedDep && $lockedDep['status'] === 'PENDING') {
                                        $stmtUpd = $db->prepare("UPDATE deposits SET status = 'CONFIRMED' WHERE id = ?");
                                        $stmtUpd->execute([$deposit['id']]);
                                        
                                        $stmtBal = $db->prepare("UPDATE users SET balance = balance + ? WHERE id = ?");
                                        $stmtBal->execute([$deposit['amount'], $deposit['user_id']]);
                                    }
                                    $db->commit();
                                } catch (Exception $e) {
                                    $db->rollBack();
                                    echo "Error processing deposit: " . $e->getMessage() . "\n";
                                }
                            }
                        }
                    }
                }
            }
        }
        
    } catch (Exception $e) {
        echo "Exception: " . $e->getMessage() . "\n";
    }
    
    // Poll every 10 seconds
    sleep(10);
}
