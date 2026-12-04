---
title: Conformal recall guarantees for pulsar candidates
banner: /images/pulsar-cover.webp
role: Research paper
tags: [Conformal prediction, Machine learning, Radio astronomy, XGBoost]
---
## How many candidates must a human check?
Pulsar surveys produce millions of candidate signals, and classifiers decide which ones a scientist inspects. Published classifiers report recall measured on one test set, which is an estimate rather than a guarantee about the next batch.

This project replaces the yes/no decision with a three-way triage: auto-reject, human review, auto-accept. The edges are set by split conformal prediction on a held-out calibration set, so the recall target is stated in advance. It works with any classifier, and was tested with an SVM, a random forest and XGBoost on the public HTRU2 and HTRU1 datasets.

## What the draft finds
- On HTRU2, mean recall stayed within 0.6 percentage points of every target from 90% to 99%, for all three classifiers, over 50 random splits.
- Edges set on the classifiers' own training scores fell short by up to 17 points (random forest).
- A 95% guarantee needed human review of 20–28% of HTRU2 candidates. At a realistic pulsar fraction of 0.1% that becomes 127–227 candidates per pulsar found, against 5–6 on HTRU1.
- The guarantee needs new candidates to resemble the calibration data: on HTRU1's official test batch, recall fell up to 3.6 points short.
- Twenty-one HTRU2 pulsars were missed by all three classifiers, against 0.08 expected if errors were independent. The remaining limit is in the features, not the models.

Written with two co-authors, S. Jayathilake and N. S. Rajapaksha, at the Department of Physics, University of Colombo. Status: manuscript draft. The cover is Figure 3 from the draft.
