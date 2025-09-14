# Architecture

This project delivers a cross‑cloud service mesh (Istio) across AWS EKS and GCP GKE with GitOps delivery via Argo CD, secured by IPsec from on‑prem (SonicWALL) and private routing (TGW ↔ HA VPN/Cloud Router).

Mermaid: High‑Level Topology
```mermaid
flowchart LR
  subgraph OnPrem[On‑Prem DC]
    SW[SonicWALL HQ\\nIPsec AES-256 IKEv2]
    AD[Windows Server\\nAD & Group Policy]
    LAN[Core LAN\\nOSPF, VTP, VLANs]
    NMS[SNMP/Alerting]
    SQ[SonarQube]
  end

  subgraph AWS[AWS]
    VPC[(VPC 10.30.0.0/16)]
    PRV1[10.30.1.0/24]
    PRV2[10.30.2.0/24]
    NAT[NAT]
    EKS[EKS + Istio]
    NLB[NLB]
    TGW[TGW]
  end

  subgraph GCP[GCP]
    VPCG[(VPC 10.40.0.0/16)]
    GPRV1[10.40.1.0/24]
    GPRV2[10.40.2.0/24]
    CNAT[Cloud NAT]
    GKE[GKE + Istio]
    GLB[External LB]
    HAVPN[HA VPN]
    CRouter[Cloud Router]
  end

  AD --- LAN
  SQ --- LAN
  NMS --- SW
  LAN --- SW

  SW <-- IPsec --> TGW
  SW <-- IPsec --> HAVPN
  TGW <-- Private VPN/BGP --> HAVPN

  VPC --- EKS
  EKS --- NLB
  VPCG --- GKE
  GKE --- GLB

  EKS <-- mTLS east‑west --> GKE
```

Mermaid: CI/CD + GitOps Flow
```mermaid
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
  note over EKS,GKE: Istio routes mTLS traffic; canary/blue‑green via VS/DR
```

Networking Notes
- On‑prem: static routes for 10.30.0.0/16 (AWS) and 10.40.0.0/16 (GCP) via SonicWALL.
- Cross‑cloud: TGW ↔ HA VPN with BGP (Cloud Router) for private service calls across clouds.
- Ingress/Egress: NLB/GLB for north‑south; NAT/Cloud NAT for egress from private nodes.

Security
- IPsec AES‑256/IKEv2; strict proposals; least‑privilege IAM and K8s RBAC.
- Istio mTLS (ISTIO_MUTUAL) for east‑west; Gatekeeper policies for guardrails.

Cost Levers
- Split node pools (on‑demand for core add‑ons, preemptible/spot for workloads).
- Autoscaling (HPA/KEDA); consolidated LBs; minimize cross‑cloud egress via private paths.
