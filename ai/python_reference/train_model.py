"""
AI-Based Indoor Positioning - Offline Reference Training Script
Final-Year Project Reference Component

Demonstrates offline model training using scikit-learn (Random Forest & KNN Classifiers)
on Wi-Fi RSSI fingerprint datasets for indoor positioning.
"""

import json
import math
import random
import os
import csv
import numpy as np

def generate_synthetic_dataset(output_path="dataset.csv"):
    """
    Generates a CSV dataset of Wi-Fi RSSI fingerprints for each node in the campus graph.
    """
    campus_path = os.path.join(os.path.dirname(__file__), '../../data/campus-dataset.json')
    if not os.path.exists(campus_path):
        print(f"Error: Campus dataset not found at {campus_path}")
        return

    with open(campus_path, 'r') as f:
        data = json.load(f)

    nodes = data['nodes']
    aps = data['accessPoints']

    fieldnames = ['sample_id', 'node_id', 'floor_id'] + [ap['mac'] for ap in aps]
    
    samples = []
    sample_id = 1

    for node in nodes:
        # Generate 20 fingerprint readings per location
        for _ in range(20):
            row = {
                'sample_id': sample_id,
                'node_id': node['id'],
                'floor_id': node['floorId']
            }
            sample_id += 1

            for ap in aps:
                # Calculate Euclidean distance in SVG map coordinates
                dist = math.hypot(node['x'] - ap['x'], node['y'] - ap['y']) / 10.0
                dist = max(dist, 0.5)
                
                # Log-distance path loss equation
                same_floor = (ap['floorId'] == node['floorId'])
                floor_penalty = 0 if same_floor else 25
                
                rssi = -40 - 10 * 2.5 * math.log10(dist) - floor_penalty + random.gauss(0, 2.5)
                rssi_clamped = max(-95, min(-30, round(rssi)))
                row[ap['mac']] = rssi_clamped

            samples.append(row)

    with open(output_path, 'w', newline='') as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(samples)

    print(f"Successfully generated {len(samples)} fingerprint samples in {output_path}")

def train_and_evaluate():
    """
    Trains K-Nearest Neighbors and Random Forest classifiers on the generated fingerprint dataset.
    """
    try:
        import pandas as pd
        from sklearn.model_selection import train_test_split
        from sklearn.neighbors import KNeighborsClassifier
        from sklearn.ensemble import RandomForestClassifier
        from sklearn.metrics import classification_report, accuracy_score
    except ImportError:
        print("Note: scikit-learn and pandas are required to run this training script.")
        print("Install via: pip install pandas scikit-learn numpy")
        return

    dataset_path = "dataset.csv"
    if not os.path.exists(dataset_path):
        generate_synthetic_dataset(dataset_path)

    df = pd.read_csv(dataset_path)
    X = df.drop(columns=['sample_id', 'node_id', 'floor_id'])
    y = df['node_id']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_weight=0.2, random_state=42)

    # 1. K-Nearest Neighbors Classifier
    knn = KNeighborsClassifier(n_neighbors=3, weights='distance')
    knn.fit(X_train, y_train)
    knn_preds = knn.predict(X_test)
    knn_acc = accuracy_score(y_test, knn_preds)

    # 2. Random Forest Classifier
    rf = RandomForestClassifier(n_estimators=50, random_state=42)
    rf.fit(X_train, y_train)
    rf_preds = rf.predict(X_test)
    rf_acc = accuracy_score(y_test, rf_preds)

    print("\n--- MODEL PERFORMANCE EVALUATION ---")
    print(f"1. K-Nearest Neighbors (KNN, k=3) Accuracy: {knn_acc * 100:.2f}%")
    print(f"2. Random Forest Classifier Accuracy:      {rf_acc * 100:.2f}%")

if __name__ == '__main__':
    csv_path = os.path.join(os.path.dirname(__file__), 'dataset.csv')
    generate_synthetic_dataset(csv_path)
    train_and_evaluate()
