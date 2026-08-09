# AI Indoor Positioning Methodology

## 1. What is RSSI Fingerprinting?
Indoor positioning using GPS fails because satellite signals are attenuated by concrete walls and roofs. **Wi-Fi Received Signal Strength Indicator (RSSI) Fingerprinting** solves this by treating the unique radio signal pattern of multiple fixed access points as a "fingerprint" for every location.

## 2. Signal Propagation Physics
The RSSI value received from an Access Point at distance $d$ is modeled using the Log-Distance Path Loss equation:

$$RSSI(d) = P_0 - 10 \cdot n \cdot \log_{10}(d) + X_\sigma$$

Where:
- $P_0$: Received signal power at 1 meter (-40 dBm).
- $n$: Path loss exponent (2.5 for typical indoor obstacle density).
- $d$: Euclidean distance between node and Access Point.
- $X_\sigma$: Zero-mean Gaussian noise representing shadow fading ($\sigma = 2.5$).
- Floor Attenuation Penalty: Additional 25 dBm drop per concrete floor layer.

## 3. K-Nearest Neighbors (KNN) Classifier
When a user clicks "Simulate My Location", the app generates a noisy RSSI vector $[RSSI_{AP1}, RSSI_{AP2}, ..., RSSI_{AP8}]$ representing their current location scan.

The KNN algorithm:
1. Calculates the Euclidean distance in 8-dimensional signal space between the live scan $S$ and pre-calculated fingerprints $F_i$:
   $$D(S, F_i) = \sqrt{\sum_{k=1}^{M} (S_k - F_{i,k})^2}$$
2. Selects the top $K=3$ nearest fingerprint vectors.
3. Computes probability scores weighted by inverse signal distance:
   $$W_i = \frac{1}{D(S, F_i) + \epsilon}$$
4. Predicts the node ID with maximum aggregated weight and calculates a confidence percentage.

## 4. Real-World Hardware Integration (Production Scope)
In a commercial hardware deployment:
- **Mobile App**: Uses Android `WifiManager` / iOS `CoreLocation` (or BLE Beacons via Web Bluetooth API) to scan real BSSIDs.
- **Sensor Fusion**: Combines RSSI fingerprinting with phone IMU accelerometer / gyroscope step counting (Dead Reckoning) for smooth continuous tracking between fingerprinted nodes.
