window.cicdDiagram = `
sequenceDiagram
  participant Dev as Developer
  participant GH as GitHub
  participant CI as GitHub Actions
  participant REG as GHCR
  participant ARGO as Argo CD
  participant EKS as EKS (AWS)
  participant GKE as GKE (GCP)
  participant SQ as SonarQube

  Dev->>GH: PR/Commit (app + k8s manifests)
  GH->>CI: Workflow trigger
  CI->>SQ: Optional code scan / quality gate
  CI->>REG: Build & push image
  CI->>GH: Update kustomize image tag (PR)
  GH->>ARGO: Repo state changed
  ARGO->>EKS: Sync AWS overlay
  ARGO->>GKE: Sync GCP overlay
  note over EKS,GKE: Istio mTLS; canary/blue‑green via VS/DR
`;

