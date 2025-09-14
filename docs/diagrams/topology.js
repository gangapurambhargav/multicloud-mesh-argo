window.topologyDiagram = `
flowchart TB
  subgraph OnPrem[On-Prem DC]
    direction TB
    SW[SonicWALL HQ\\nWAN: 203.0.113.10\\nLAN: 10.0.0.0/16\\nIPsec AES-256 IKEv2]
    VLAN10[VLAN10-APP\\n10.0.10.0/24]
    VLAN20[VLAN20-OPS\\n10.0.20.0/24]
    OSPF[OSPF Area 0]
    AD[Windows Server\\nAD & Group Policy]
    SQ[SonarQube]
    NMS[SNMP/Alerting]
    VLAN10 --- OSPF
    VLAN20 --- OSPF
  end

  subgraph Branches[Branch Sites]
    direction TB
    B1[SonicWALL Branch1\\nWAN: 198.51.100.11]
    B2[SonicWALL Branch2\\nWAN: 198.51.100.12]
    B3[SonicWALL Branch3\\nWAN: 198.51.100.13]
    B4[SonicWALL Branch4\\nWAN: 198.51.100.14]
    B5[SonicWALL Branch5\\nWAN: 198.51.100.15]
  end

  subgraph AWS[AWS us-east-1]
    direction TB
    VPC[(VPC aws-mesh\\n10.30.0.0/16)]
    IGW[Internet Gateway]
    NAT[NAT Gateway]
    TGW[Transit Gateway]
    subgraph SubnetsAWS[Subnets]
      direction LR
      PUBA[public-a\\n10.30.11.0/24]
      PUBB[public-b\\n10.30.12.0/24]
      PRVA[private-a\\n10.30.1.0/24]
      PRVB[private-b\\n10.30.2.0/24]
    end
    EKS[EKS eks-mesh\\nIstio enabled]
    NLB[NLB (ingress)]
  end

  subgraph GCP[GCP us-central1]
    direction TB
    VPCG[(VPC gcp-mesh\\n10.40.0.0/16)]
    CNAT[Cloud NAT]
    CRouter[Cloud Router\\nASN 64514]
    HAVPN[HA VPN\\nTunnel0/1]
    subgraph SubnetsGCP[Subnets]
      direction LR
      GPRV1[subnet-a\\n10.40.1.0/24]
      GPRV2[subnet-b\\n10.40.2.0/24]
    end
    GKE[GKE gke-mesh\\nIstio enabled]
    GLB[External HTTP(S) LB]
  end

  AD --- SW
  SQ --- SW
  NMS --- SW

  B1 -- IPsec --> SW
  B2 -- IPsec --> SW
  B3 -- IPsec --> SW
  B4 -- IPsec --> SW
  B5 -- IPsec --> SW

  SW -- IPsec IKEv2 --> TGW
  SW -- IPsec IKEv2 --> HAVPN

  TGW -- VPN BGP 64512<->64514 --> HAVPN

  VPC --- IGW
  VPC --- NAT
  VPC --- SubnetsAWS
  PRVA --- EKS
  PRVB --- EKS
  PUBA --- NLB
  PUBB --- NLB

  VPCG --- CNAT
  VPCG --- CRouter
  VPCG --- SubnetsGCP
  GPRV1 --- GKE
  GPRV2 --- GKE
  GKE --- GLB

  EKS -- Istio mTLS east-west --> GKE
`;
