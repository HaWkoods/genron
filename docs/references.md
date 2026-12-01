# 参考文献の調査・利用規約

制定：2026-11-26。

## 資料の選択
- 各ノートの構成案を作る前に、接続された Google Drive にあるユーザー所蔵の数学書・論文・講義ノートを積極的に検索する。日本語・英語の主題名、著者名、書名、関連用語を適宜用いる。
- 所蔵資料を優先的な調査対象とするが、適切な資料がない場合や内容が不十分な場合は、公開されている信頼できる文献も補足する。
- ブルバキの思想・体系を参照しつつ、当該主題に適した複数の文献を比較し、必要な仮定、定義の相違、証明方法、理論の一般性、既存の依存グラフとの整合性を調べる。文献の配列をそのまま採用しない。

## 調査・引用
- ファイル名や検索結果だけで参照済みとしない。可能な限り該当箇所の本文を確認する。
- 実際に参照した文献について、著者、書名・論文名、版・刊行情報（確認できる範囲）、章節・頁、利用目的を原稿の参考文献・制作記録等に記す。確認できない事項は捏造せず、不明とする。PDF頁と冊子の頁が異なる場合は区別する。
- 引用と数学原論独自の定義・論証・構成を区別する。証明は理解した上で独自の記述に再構成し、直接引用は必要最小限とする。
- 原論で使用する結果は、文献に記載されているだけでは使用可能としない。原論の台帳に登録された前提から論証するか、明示的に採用した公理・背景知識として登録する。外部文献の引用で循環や論証の欠落を隠さない。
- 文献間の定義や仮定の違いは原論の統一規約に照らして処理する。依存先が増減する場合は知識台帳を更新する。
- 原稿への参考文献記載は通常の書誌情報を用いる。ユーザーの所蔵PDF本体、非公開のDriveリンクや認証情報は、明示的な指示と権利上の根拠がない限りGitHubへ転載しない。資料を勝手に移動・変更・共有しない。

## 報告
参照した資料、実際に確認した範囲、確認できなかった資料・箇所、採用した論証方法と理由を制作報告に含める。閲覧不能の場合はその制約を明記する。現時点では個別ノート未制作のため、特定文献の採用は未決定である。

## 演習問題の選定・改題（2026-12-01）
- 対象ノート本文に加え，所蔵文献の該当章節・章末節末演習を実際に調査する．原論本文に未収録の命題・定理・系・例・反例・応用も出題候補とする．
- 既収録の理論から新しい帰結を導くものを優先する．未収録の結果を問うときは証明を与え，必要な補題は誘導又は解答中で論証する．後続理論を暗黙に要求しない．
- 文献の問題をそのまま転載するのではなく，原論の記法・仮定・一般性・依存関係に合わせて独自に再構成する．複数文献の着想を組み合わせる場合も各出典を明示する．
- 制作記録には，対象の問題ID，実際に閲覧した著者・書名・版・章節・頁・問題番号（確認可能な範囲），参考にした内容と改題の意図を記録する．文献本文を取得できない場合はその旨を明示する．参照知識の恒久IDは書誌情報と区別する．

### 演習制作記録（2026-12-01）

| 問題ID | 確認した文献・箇所 | 改題の内容 |
|---|---|---|
| `polynomial-units-nilpotence` | M. F. Atiyah and I. G. Macdonald, *Introduction to Commutative Algebra*, Addison-Wesley, 1969, Ch. 1, Exercises 1–2, pp. 10–11 | 単元判定を素イデアルによる還元で独自に証明し，有限剰余環での単元の個数と逆元を問う．N-70・N-72 の本文を照合． |
| `distance-hyperplane-no-minimizer` | H. Brezis, *Functional Analysis, Sobolev Spaces and Partial Differential Equations*, Springer, 2011, Ch. 1, Exercise 1.17, p. 24 | 一般閉部分空間への距離の双対表示を導き，重み付き積分を用いて最良近似の非存在を示す．N-23・N-179 の本文を照合． |
| `catalan-parentheses-trees` | M. Aigner, *A Course in Enumeration*, Springer, §3.1, pp. 101–102, Catalan Numbers | 括弧列と完全括弧付けの数を非線形母函数で決定する．形式平方根の計算を自己完結させる．N-267 の本文を照合． |

上記は所蔵PDFの抽出本文を確認した記録である．組版画像との照合，台帳全体の機械検査及び独立査読は未実施．問題文・解答は独自に再構成した草稿であり，公開は別途指示に従う．

### 線形代数演習の増補（2026-12-01）

| 問題ID | 確認した文献・箇所 | 再構成・照合 |
|---|---|---|
| `discrete-antiderivative-power-sums` | M. Aigner, *A Course in Enumeration*, §5.2, p. 195（差分作用素と離散積分） | 多項式空間の次元と線形同型による存在一意性，5乗和への適用．N-96・N-97 を照合． |
| `grid-independent-transfer-matrix` | 同書 §10.3, pp. 484–485（転送行列法） | 2行格子に特殊化し，対称な不変部分空間での2次行列，Cayley–Hamiltonによる一般項と成長率．N-98・N-100・N-101 を照合． |
| `discrete-dirichlet-spectrum` | 同書 §3.1, pp. 97–98（三重対角行列の固有値の例） | 境界値問題として出題し，三角函数による固有ベクトルと基底まで求める．N-99・N-100 を照合． |
| `binomial-evaluation-determinant` | 同書 §8.1 の後の演習 8.1・8.3, p. 349（Vandermonde型・二項係数行列式） | 二項係数多項式の評価行列へ改題し，Newton型基底による行列式の計算．N-98・N-99 を照合． |

独自出題：`hermite-interpolation-dimension`，`cyclic-lights-rank`，`graph-even-subgraphs-dimension`，`minimal-polynomial-resolvent`，`quadratic-ellipsoid-extremum`，`dual-basis-quadrature`，`tensor-rank-polynomial-separation`．これらは原論の N-96・N-97・N-98・N-99・N-100・N-101・N-103・N-17・N-111 の対応する命題を確認して独自に構成した．所蔵文献の直接的な出典は付していない．全11題について完全解答と参照知識を site/problems.json に登録した．T-15 は12題，T-17 は3題となり，通常の1〜3題の目安を応用の多様性により超える．全体の機械検査・独立査読・ブラウザ確認は未実施であり，公開は別途明示指示に従う．

### 代数学演習の増補（2026-12-01）

| 問題ID | 実際に確認した文献 | 再構成の内容 |
|---|---|---|
| `idempotents-ring-decomposition` | Atiyah–Macdonald, *Introduction to Commutative Algebra*, 1969, Ch. 1, Exercises 12, 22；Ch. 2, Direct Sum and Product | 冪等元による分解から合同式の全解へ進む． |
| `localization-zero-divisor-components` | 同書 Ch. 1, Exercise 22（冪等元と直積分解） | 零因子を持つ具体的な環の三通りの局所化に応用． |
| `idempotent-projective-nonfree-module` | 同書 Ch. 2, Direct Sum and Product, pp. 20–21 | 自由加群の直和因子が自由でない例を法6で具体化． |
| `module-local-global-equality` | 同書 Ch. 3, Propositions 3.8–3.9, pp. 40–41 | 加群の局所的零判定から一つの連立方程式の整数可解性を導く． |
| `artin-roots-of-unity` | 同書 Ch. 8, Artin Rings（構造の導入）及び Ch. 1 の冪等元に関する演習 | 原論のArtin局所環分解から平方根の個数を計算する． |
| `integral-closure-localization` | 同書 Ch. 5, Proposition 5.12 | 零因子を許す場合の分母消去を明示し，二次整域の正規化を具体化．原論N-392の既収録命題の応用を主眼とする． |
| `character-two-transitive` | J.-P. Serre, *Linear Representations of Finite Groups*, §§1.2(c), 2.3 | 置換表現の指標と直交関係を用いて二重推移性を特徴づける． |
| `group-algebra-s3-decomposition` | 同書 §§2.3–2.4 | 指標の自己内積と正則表現の次元を原論のArtin–Wedderburnの定理と結合し，群代数を具体的に分解する． |
| `class-number-minus-six` | J. Neukirch, *Algebraic Number Theory*, Ch. I §§5–6, §5 Exercise 3, §6 Exercise 3, (6.1), (6.3) | Minkowskiのノルム評価を虚二次体の円板で直接導き，実際のイデアル類群を計算する． |

上記以外の11題は，原論の該当ノートの命題から構成した独自出題であり，直接の文献出典は未特定である．20題すべてに解答・考察・参照知識IDを登録した．T-15は直前の増補で12題を収録済みなので今回の増補対象から除き，T-09・10・16・17・19・20・21・37および本文のある発展篇T-67・68・69を増補した．未執筆理論のみで構成されるT-70〜72には出題していない．文献は抽出本文を確認したもので，PDF組版画像との照合・台帳全件機械検査・独立査読は未実施．問題IDの一意性・解答と参照IDの存在は確認した．公開は別途指示に従う．

### 論文を出題源とする調査（2026-12-02）

教科書・専門書に加え，短い研究論文，解説論文，数学雑誌の問題欄を調査対象とする．出題の際は原論の既収録理論から解けるか，問題文と誘導の適切さ，帰結の非自明性を評価する．出典には本文の確認状況も明記する．

- `conjugate-class-commuting-probability`：W. H. Gustafson, “What is the Probability that Two Group Elements Commute?”, *The American Mathematical Monthly*, 80 (1973), no. 9, 1031–1034. DOI: https://doi.org/10.1080/00029890.1973.11993437. 出題時は原論の群論の命題から独自に構成し，当該論文は直接参照していない．2026-12-02 に出版社の書誌情報と後続研究による非可換群の可換確率の上界 5/8 の帰属を確認した．原著全文・証明の照合は未実施．関連文献：https://link.springer.com/article/10.1007/s10231-023-01380-5 （Gustafson の定理への言及を確認）．

### 承認済み演習8題の採録（2026-12-02）

以下は試作から採録した問題の出典・関連文献である．公開書誌・抄録・定理の二次的記述を確認したものと，原著全文を精査したものを区別する．解答は原論の収録命題に基づいて独自に構成した．今回の原著全文・頁画像の精査及び独立査読は未実施である．

- `transitive-action-derangement-bound`：P. J. Cameron and A. M. Cohen, “On the number of fixed point free elements in a permutation group”, *Discrete Mathematics* 106–107 (1992), 135–138. DOI: https://doi.org/10.1016/0012-365X(92)90540-V. 出版社抄録及び大学の書誌記録を確認．推移的作用の固定点数の二つの平均を用いる形に再構成した．
- `three-proper-subgroups-klein-quotient`：M. Bruckheimer, A. C. Bryan and A. Muir, “Groups Which are the Union of Three Subgroups”, *The American Mathematical Monthly* 77 (1970), no. 1, 52–57. DOI: https://doi.org/10.1080/00029890.1970.11992416. 出版社検索結果・JSTOR目次・後続文献の書誌を確認．Scorzaの定理として知られる結果を採録した．
- `equiangular-lines-gerzon-bound`：P. W. H. Lemmens and J. J. Seidel, “Equiangular lines”, *Journal of Algebra* 24 (1973), no. 3, 494–512. DOI: https://doi.org/10.1016/0021-8693(73)90123-3. 出版社・大学の書誌記録及び後続研究による Theorem 3.5 のGerzonの絶対上界への言及を確認．実対称行列の線形独立性による演習に再構成した．
- `compact-nonexpansive-surjection-isometry`：H. Freudenthal and W. Hurewicz, *Fundamenta Mathematicae* 26 (1936), 120–122. DOI: https://doi.org/10.4064/fm-26-1-120-122. 出版機関の書誌記録と後続の定理記述を確認．双方向を点列コンパクト性から証明する問題とした．原著題名は未照合のため記録しない．
- `poincare-recurrence-finite-measure`：Poincaréの回帰定理の有限測度空間版．https://mathworld.wolfram.com/PoincareRecurrenceTheorem.html の定理記述を確認．逆写像の存在を要求しない．原著の書誌・証明は未調査．
- `finite-dimensional-translation-invariant-functions`：P. M. Anselone and J. Korevaar, “Translation Invariant Subspaces of Finite Dimension”, *Proceedings of the American Mathematical Society* 15 (1964), no. 5, 747–752. DOI: https://doi.org/10.1090/S0002-9939-1964-0169048-7. JSTOR目次・書誌及び後続研究の定理記述（https://doi.org/10.1007/s00010-025-01190-5）を確認．原著の一般形を滑らかな函数の場合に限定し，有限次元の双対性とJordan標準形によって独立に証明した．
- `landau-derivative-interpolation-bound`：E. Landau, “Einige Ungleichungen für zweimal differentiierbare Funktionen”, *Proceedings of the London Mathematical Society* s2-13 (1914), 43–49. DOI: https://doi.org/10.1112/plms/s2-13.1.43. 出版社書誌を確認．全実直線における定数の評価はTaylorの定理から独立に導いた．原著における具体的な定数・定義域は未照合．
- `reduced-artin-product-fields`：原論 N-143「Artin環」の根基の冪零性（K-001436）及び極大イデアルの有限性（K-001435）から中国剰余定理を用いて構成した演習．外部文献との追加照合は未実施．

採録時に非零環・正整数・Euclid内積等の仮定を明確化し，余分な具体例の小問を追加しない方針を維持した．
