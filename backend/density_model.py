"""
density_model.py — DensityNet Inference Module
================================================
Loads the trained DensityNet checkpoint and provides
a drop-in replacement for the gradient-magnitude heuristic.

Usage:
    from density_model import infer_density
    density = infer_density(frame_bgr)   # frame: np.ndarray H×W×3 uint8
"""

import os
import numpy as np
import torch
import torch.nn as nn

MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "densitynet.pt")


class DensityNet(nn.Module):
    """Must match architecture in train_density_model.py exactly."""
    def __init__(self):
        super().__init__()
        self.col1 = nn.Sequential(
            nn.Conv2d(1, 16, kernel_size=9, padding=4),
            nn.BatchNorm2d(16), nn.ReLU(inplace=True), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, kernel_size=7, padding=3),
            nn.BatchNorm2d(32), nn.ReLU(inplace=True), nn.MaxPool2d(2),
        )
        self.col2 = nn.Sequential(
            nn.Conv2d(1, 20, kernel_size=7, padding=3),
            nn.BatchNorm2d(20), nn.ReLU(inplace=True), nn.MaxPool2d(2),
            nn.Conv2d(20, 40, kernel_size=5, padding=2),
            nn.BatchNorm2d(40), nn.ReLU(inplace=True), nn.MaxPool2d(2),
        )
        self.col3 = nn.Sequential(
            nn.Conv2d(1, 24, kernel_size=5, padding=2),
            nn.BatchNorm2d(24), nn.ReLU(inplace=True), nn.MaxPool2d(2),
            nn.Conv2d(24, 48, kernel_size=3, padding=1),
            nn.BatchNorm2d(48), nn.ReLU(inplace=True), nn.MaxPool2d(2),
        )
        self.fusion = nn.Sequential(
            nn.Conv2d(120, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128), nn.ReLU(inplace=True),
            nn.Conv2d(128, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64), nn.ReLU(inplace=True),
            nn.AdaptiveAvgPool2d((4, 5)),
        )
        self.head = nn.Sequential(
            nn.Flatten(),
            nn.Linear(1280, 256), nn.ReLU(inplace=True), nn.Dropout(0.4),
            nn.Linear(256, 64),   nn.ReLU(inplace=True), nn.Dropout(0.2),
            nn.Linear(64, 1),     nn.Sigmoid(),
        )

    def forward(self, x):
        f1 = self.col1(x)
        f2 = self.col2(x)
        f3 = self.col3(x)
        return self.head(self.fusion(torch.cat([f1, f2, f3], dim=1))).squeeze(1)


# ── Singleton model loader ───────────────────────────────────────────
_model = None
_model_info = {}


def _load_model():
    global _model, _model_info
    if _model is not None:
        return _model
    if not os.path.exists(MODEL_PATH):
        return None
    checkpoint = torch.load(MODEL_PATH, map_location="cpu", weights_only=False)
    net = DensityNet()
    net.load_state_dict(checkpoint["model_state"])
    net.eval()
    _model = net
    _model_info = {
        "epoch":     checkpoint.get("epoch"),
        "val_mae":   checkpoint.get("val_mae"),
        "val_r2":    checkpoint.get("val_r2"),
    }
    print(f"[DensityNet] Loaded checkpoint — epoch={_model_info['epoch']}, "
          f"MAE={_model_info['val_mae']:.4f}, R²={_model_info['val_r2']:.4f}")
    return _model


def model_available() -> bool:
    """Returns True if trained model checkpoint exists."""
    return os.path.exists(MODEL_PATH)


def get_model_info() -> dict:
    _load_model()
    return _model_info


def infer_density(frame_bgr: np.ndarray) -> float:
    """
    Run DensityNet inference on a BGR crowd frame.

    Args:
        frame_bgr: uint8 np.ndarray of shape (H, W, 3)

    Returns:
        density: float in [0, 1]
    """
    import cv2
    net = _load_model()
    if net is None:
        raise RuntimeError("DensityNet model not found. Run train_density_model.py first.")

    # Preprocess: BGR → gray → resize → normalise → tensor
    gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
    resized = cv2.resize(gray, (160, 128), interpolation=cv2.INTER_AREA)
    tensor = torch.from_numpy(resized.astype(np.float32) / 255.0).unsqueeze(0).unsqueeze(0)

    with torch.no_grad():
        density = float(net(tensor).item())

    return float(np.clip(density, 0.0, 1.0))


# Pre-load on import if checkpoint exists
_load_model()
