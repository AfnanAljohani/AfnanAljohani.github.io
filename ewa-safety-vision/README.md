# EWA Safety Vision — رؤية السلامة

Bilingual (Arabic RTL / English) demo for the Energy & Water Academy Safety Club: upload a photo and a YOLO11n model detects PPE and missing-PPE violations in the browser (ONNX Runtime Web), then maps each finding to a JHA row (hazard → consequence → control).

- Model: YOLO11n fine-tuned for 8 epochs on the Ultralytics Construction-PPE dataset (validation mAP50 64%).
- Dataset credit: Ultralytics Construction-PPE Dataset, Ultralytics team, November 2026, CC BY 4.0 — https://docs.ultralytics.com/datasets/detect/construction-ppe (images resized, detections drawn).
- Academy photos: Safety Club inspection round (manual labels) and EWA safety-induction slides.
- Runtime: onnxruntime-web 1.22.0 (MIT).

Design by Afnan Aljohani — AI & Data Science Engineer.
