# Problem Statement & Solution Overview

## Project Statement
Implement a cross‑cloud service mesh (Istio) with GitOps (Argo CD) to deliver secure, progressive deployments (canary/blue‑green) across EKS and GKE, integrated with on‑prem via SonicWALL IPsec and private TGW↔HA VPN routing.

## Business Drivers
- Safer releases: Traffic shifting per route, health‑gated rollouts, and quick rollback.
- Consistency: Declarative desired state with drift detection and self‑heal.
- Security: mTLS by default for east‑west traffic; policy guardrails.
- Hybrid: Integrate existing on‑prem identity/network with cloud‑native apps.

## Requirements
- Istio for mTLS, destination rules, and virtual services across clusters.
- Argo CD apps for each environment/overlay; automated sync and rollback.
- IPsec tunnels to AWS/GCP and BGP‑backed private cross‑cloud paths.
- Ingress via NLB (AWS) and GLB (GCP); NAT egress for private nodes.

## Architecture (at a glance)
- On‑prem: SonicWALL, AD/GPO, SNMP, optional SonarQube.
- AWS: EKS + Istio, VPC 10.30.0.0/16, NLB, TGW.
- GCP: GKE + Istio, VPC 10.40.0.0/16, GLB, HA VPN + Cloud Router.
- GitOps: Argo CD app‑of‑apps syncing cloud overlays from Git.

See diagram: `multicloud-mesh-argo/docs/diagrams/topology.png`

## Why This Approach
- Istio: Rich traffic policies, mTLS, and telemetry for safe multi‑cluster ops.
- Argo CD: Visual GitOps, app‑of‑apps, automated sync and rollback.
- GH Actions: Seamless GitHub integration for build/push, PR‑based image tagging.

## Alternatives Considered (and why not)
- Linkerd/App Mesh: Lighter or cloud‑native, but fewer advanced routing features or cloud‑specific.
- Flux: Solid GitOps, but less visual and discoverable for broader teams.
- Jenkins only: Strong on‑prem CI, but less native to GitHub and GitOps workflows.

## Cost Optimization
- Node pools: On‑demand for core add‑ons; Spot/Preemptible for app pools.
- Autoscaling: HPA and KEDA for event‑driven workers; scale‑to‑zero in dev.
- Mesh tuning: Limit sidecar resources; trim telemetry in non‑prod; consolidate gateways.
- Egress control: Keep cross‑cloud calls private via TGW↔HA VPN.

Initial vs Optimized (monthly, ballpark)
- Initial ≈ $780 → Optimized ≈ $340 via discounted nodes, right‑sized mesh, fewer LBs.

## Risks If Not Implemented
- Risky releases without canary; larger blast radius on issues.
- Environment drift and longer MTTR without GitOps.
- Reduced east‑west security posture without mTLS.

## Outcomes (what to showcase)
- Canary/blue‑green across clouds with Istio VS/DR.
- GitOps self‑heal and audit trail via Argo CD.
- Cost savings from autoscaling and tuned sidecars.

## How to Demo
- Mesh: `k8s/istio/{virtualservice.yaml,destinationrule.yaml}`
- GitOps: `k8s/argo/apps.yaml` (set repoURL)
- CI: `.github/workflows/ci.yml`
- Manifests: `k8s/base` and `k8s/overlays/{aws,gcp}`
