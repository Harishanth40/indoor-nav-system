# AI Indoor Positioning — Python Reference Implementation

> **Notice**: This folder contains an **offline reference training script** (`train_model.py`) provided for academic demonstration and viva presentations. The active web application uses the production-grade TypeScript KNN classifier located in `ai/positioning_model.ts` so that no external Python backend or cloud microservice is required for live deployment.

## Overview
This reference module demonstrates how the indoor positioning model would be trained offline in a production pipeline using Python data science toolkits (`scikit-learn`, `pandas`, `numpy`).

## Methodology
1. **Fingerprint Dataset Generation**: Reads campus topology from `data/campus-dataset.json` and models RF propagation via log-distance path loss.
2. **Feature Matrix**: Inputs consist of RSSI readings from 8 fixed Wi-Fi Access Points across campus.
3. **Target Labels**: Discrete room node IDs (`b1-f0-n1`, `b1-f0-n5`, etc.).
4. **Classifiers**:
   - **K-Nearest Neighbors (KNN)**: Weighted Euclidean signal space classifier.
   - **Random Forest**: Ensembled decision tree classifier.

## Running the Reference Script
```bash
cd ai/python_reference
pip install pandas scikit-learn numpy
python train_model.py
```
