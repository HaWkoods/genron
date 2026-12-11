# Genron Verification 001 — 階層1–2
検証対象コミット: 97167272a457d27dd4641420ef9532ae2c8a7191

## 結果
ユーザー提供の Genron_result001.txt により、Windows / Lean 4.37.0-rc2（commit 97c12b4b3a30da846df0acb6ea9bedffa21428ea）で N1・N2 とも終了コード0、108件の公理出力に sorryAx なしと確認。
Mathlib commit（ローカル環境）: 0c200c9b54fe785fbaeea52be8f47c60245788bc
報告書上のSHA256（順に N1, N2）:
- 964EFB76F6E7B50853AA3262F7EECCA331CFAEBAF9B9AF5F02BDA1F8EE891206
- 2E8C2D9628BE3A66C8DB7B1CD7D1CD2A9C3F92DD2823C22F5581F3ED9346136D
上記は報告書の記録値であり、別途ハッシュ照合はしていない。
GitHub Actions の Lean formalization pilot（run 48742030071）および Knowledge consistency（run 48742030133）も成功と確認。

| ノート | 定理宣言（補助定理含む） | 公理なし | Classical.choice 依存 |
|---|---:|---:|---:|
| N-1 | 34 | 27 | 7 |
| N-2 | 74 | 24 | 20 |
| 合計 | 108 | 51 | 27 |

検出された公理は propext, Classical.choice, Quot.sound のみ。
## 未検証
- 台帳・本文との全項目の意味的同値性、証明項の依存DAGとの一致。
- N-2 の型付き集合表現と SetTheory による公理的モデルの対応。
- N-3での選択公理導入に先立つ Classical.choice 依存の整理。Lean の排中律実装の依存と、写像構成での選択演算の使用を分離する必要がある。集合論的選択公理を必要とするとの結論はこの出力だけからは導かれない。
- 完全な被覆監査。公理出力は定理宣言を対象とし、全定義・原稿の対応を保証しない。
状態: 記載済みコードのコンパイル及び標準公理許容リスト検査成功。原論全体としての形式検証完了ではない。
