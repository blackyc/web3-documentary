# Research — btc-quantum

Claim → source. Every statement spoken in the episode must map to a row here.

| # | Claim as spoken | Source | Checked |
|---|---|---|---|
| 1 | 私钥可轻易生成公钥，反向推导在传统计算机上不可行 | secp256k1 ECDLP; Bitcoin 开发者文档（私钥/公钥） | 2026-11-26 |
| 2 | Bitcoin 使用 secp256k1；ECDSA，Taproot 使用 Schnorr | BIP-340 / BIP-341; bitcoin.org/bip/341 | 2026-11-26 |
| 3 | 银行/互联网也使用同一类公钥密码学（TLS、RSA、AES、证书、身份认证、权限管理），但不是同一套算法与参数 | 公开的 TLS/RSA 规范与银行安全实践 | 2026-11-26 |
| 4 | AI 可辅助代码审计、漏洞发现、数学研究；不等于能从公钥直接算出私钥 | 无公开的 ECDLP 破译结果；措辞为"没有发生" | 2026-11-26 |
| 5 | Shor 算法在足够强大的容错量子计算机上可威胁 ECC/RSA | Shor 1994/1997; NIST 后量子迁移说明 | 2026-11-26 |
| 6 | Grover 对哈希搜索带来平方级加速，但不等于直接攻破 SHA-256 | Grover 1996; NIST PQC FAQ（对称密钥安全强度减半） | 2026-11-26 |
| 7 | 伪造签名不等于改写历史区块或凭空造币 | Bitcoin 共识规则（UTXO、PoW、2100 万上限） | 2026-11-26 |
| 8 | 银行可集中轮换密钥/证书、暂停服务、冻结账户；Bitcoin 无中央管理员 | 银行业务连续性实践；Bitcoin 去中心化运行方式 | 2026-11-26 |
| 9 | BIP 流程：公开讨论、实现、审查、测试、生态协调；不是开发者投票或矿工单方面决定 | BIP-3（Updated BIP Process） | 2026-11-26 |
| 10 | BIP-141 SegWit：Deployed，2017-08-24 激活 | https://bitcoin.org/bip/141/ | 2026-11-26 |
| 11 | BIP-341 Taproot：Deployed，2021-11-14 激活，Schnorr 签名 | https://bitcoin.org/bip/341/ | 2026-11-26 |
| 12 | BIP-360 P2MR：Draft；移除 Taproot key-path 花费路径，为后量子签名预留路径；本身不是完整后量子签名方案 | https://bitcoin.org/bip/360/ | 2026-11-26 |
| 13 | BIP-361：Draft；后量子迁移与旧签名（ECDSA/Schnorr）退出；不是冻结或销毁旧币 | https://bitcoin.org/bip/361/ | 2026-11-26 |
| 14 | 旧地址资产不会自动迁移，需要钱包、交易所、节点与用户配合 | BIP-361 讨论与迁移实践 | 2026-11-26 |

## Wording rules applied in the script

- 量子威胁始终加"未来 / 如果 / 足够强大的容错量子计算机"限定。
- 签名风险与哈希加速分镜解释，画面用 `≠` 明确区分。
- BIP 卡片状态徽章直接来自页面状态（Deployed / Draft），不做"已通过"表述。
- 迁移镜头明确写"不会自动迁移 · 不会自动保护"。
