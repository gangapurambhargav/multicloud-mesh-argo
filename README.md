# Multicloud Mesh with Argo CD (AWS + GCP + On‑Prem IPsec)

What We Deployed
- AWS: VPC (private subnets, NAT), EKS with Istio service mesh, NLB ingress.
- GCP: VPC (private subnets, Cloud NAT), GKE with Istio, External LB.
- Cross‑cloud: AWS TGW ↔ GCP HA VPN/Cloud Router for private routing and mTLS east‑west.
- On‑prem: SonicWALL (AES‑256/IKEv2), AD/Group Policy, OSPF/VTP/VLANs; GitOps admin workstation.
- CD: Argo CD for progressive delivery (canary/blue‑green), GitHub Actions for CI.
- Quality & Security: SonarQube gates (optionally self‑hosted), OpenPolicyAgent Gatekeeper for K8s policies.
- Observability: Prometheus, Grafana, Kiali for mesh; SNMP exporter for SonicWALL; scripted failover.

Why We’re Using This
- GitOps-first: Declarative desired state with Argo CD improves auditability and rollbacks.
- Resilience: Cross‑cloud service mesh and mTLS; traffic shifting per‑route for safe releases.
- Cost control: Separate spot/preemptible node pools for mesh sidecars and app workloads.

How We’re Saving Money
- Split node pools: on‑demand for control-plane critical addons; spot/preemptible for workloads.
- Autoscaling: HPA + KEDA for event-driven scale; scale-to-zero for worker services.
- Consolidation: One Argo CD per environment; shared Prometheus stack; minimal LBs.
- Egress minimization: Private TGW↔HA VPN paths for cross‑cloud calls instead of public egress.

Architecture Diagram (Mermaid)
```mermaid
flowchart LR
  subgraph OnPrem[On‑Prem DC]
    SW[SonicWALL HQ\nIPsec]
    AD[AD/Group Policy]
    LAN[OSPF, VTP, VLANs]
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

  SW <-- IPsec --> TGW
  SW <-- IPsec --> HAVPN
  TGW <-- Private VPN/BGP --> HAVPN
  EKS <-- mTLS east-west --> GKE
  NMS --- SW
  SQ --- LAN
```

Repo Structure (minimal scaffold)
- `k8s/` — Argo CD app-of-apps, Istio base, demo service (overlays for AWS/GCP)
- `ci/` — GitHub Actions workflow (build, test, push)
- `network/` — SonicWALL references, mesh notes
- `docker/app/` — Demo service container

Quick Links
- Problem Statement: `multicloud-mesh-argo/PROBLEM_STATEMENT.md`
- Architecture Diagram (PNG): `multicloud-mesh-argo/docs/diagrams/topology.png`
- Diagram Viewer (HTML): `multicloud-mesh-argo/docs/diagrams/index.html`

Getting Started
- Deploy network (IPsec, routes), then bootstrap Istio and Argo CD.
- Point Argo CD at this repo’s `k8s/` to sync environments.
- Configure SNMP exporter and dashboards for tunnel and mesh health.

Costs
- Initial (ballpark): ~$780/mo (EKS+GKE with Istio, LBs, NAT, VPN)
- Optimized (ballpark): ~$340/mo (preemptible/spot, right-sized mesh, consolidated LBs)
- Savings via preemptible/spot pools for sidecar-heavy meshes and scale-to-zero for low-traffic services.
