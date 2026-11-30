# 応用問題集の一般性監査（2026-12-01）

全80大問の問題文と参照知識を確認し，47題を一般化して問題文・解答・考察を改訂した．20題は既に自然な一般形を扱うか，対象分野の範囲内で適切な定理・例であるため維持した．13題は具体的応用又は仮定の必要性を示す反例として維持した．恒久問題ID，総数及び知識台帳本体は変更しない．一般化のためだけに不要な前提を加えず，旧問題の具体例を可能な限り帰結として保持する．

## 改訂（47題）

- `valuation` — 局所化と局所的な環の判定
- `crt-square` — 任意の法における1の平方根の分類
- `rsa-crt` — 平方因子を持たない法における冪写像の可逆性
- `fixedpoint` — 縮小写像の近似反復と摂動安定性
- `rationals-no-complete-metric` — 孤立点のない可算空間と完全距離化
- `sylow-fifteen` — 相異なる二素数の積を位数とする群
- `jordan-ranks` — 冪の階数による冪零作用素の完全分類
- `tor` — 商による係数変更とTorの計算
- `extension-two` — 巡回群によるAbel群の拡大の分類
- `finite-field-cyclic` — 体の乗法群の任意の有限部分群は巡回群
- `integer-polynomial-interpolation` — 整数値多項式とNewton補間基底
- `integer-lattice-index` — 整数格子の指数と行列式
- `compact-diagonal` — 対角作用素のコンパクト性の必要十分条件
- `baire-eventually-zero` — Baire空間における各点での性質の局所的一様化
- `p-adic-geometric` — 非Archimedes完備体の級数
- `topological-quotient` — 稠密部分群による商位相の特徴づけ
- `binary-words` — 連続する1の禁止と母函数
- `frullani` — Frullaniの積分公式
- `functional-integral` — Hilbert空間における有限個の線形制約と最小ノルム
- `primes-three-mod-four` — Fermatの二平方和定理と整数の二平方和判定
- `gaussian-65` — 二平方和の全表示と表示数
- `variational-maximum` — 一般の外力に対する二次汎函数の最大化
- `variational-area` — 一般の重み付き積分制約下のDirichletエネルギー最小化
- `smith` — 有限表示Abel群の元の位数の分布
- `galois` — 二次拡大の合成体と中間体の分類
- `noether` — Noether性と無限方程式族の有限化
- `spec-integers` — 素スペクトルの分離性と既約閉集合
- `split-prime-seven` — 多項式の還元による素イデアルの分類
- `hahn-limit` — 平行移動不変な極限汎函数の存在
- `nakayama-divisible` — Jacobson根基の加群による特徴づけ
- `fermat-group` — 有限群・有限体の冪に関する定理
- `wilson-group` — 有限Abel群の全元の積
- `circle-square-root` — 円周上の冪写像の連続根の存在条件
- `regular-representation` — 有限群の生成元による平均操作の収束
- `fibonacci-matrix` — 任意次数の線形漸化式と作用素
- `gaussian-integral` — 任意次元の正定値二次形式のGauss積分
- `punctured-line` — 点の除去による実直線の位相的特徴
- `density` — 絶対連続成分と特異成分の分離
- `spectrum` — 接触の重複度と商環
- `logic` — 有限モデルの大きさと無限モデルの存在
- `derangements-ten` — 固定点の個数の分布と極限
- `cube-colorings` — 立方体の任意色数の彩色の軌道数
- `ode-fixed-point` — 常微分方程式の定量的な局所存在と一意性
- `yoneda` — 有限集合の写像族から対象間の写像を復元する
- `haar-multiplicative` — 正実数の乗法群の不変測度の完全分類
- `complex-primitive` — 円環上の正則函数の原始函数の存在判定
- `dominated-limit` — 冪による積分領域の切断と極限

## 現行の一般性を維持（20題）

- `quantifier-separation` — 量化された選言と一様な証人
- `commuting-equivalences` — 同値関係の合成と共通の商
- `minimal-total-relation` — 選択公理と極小の関係
- `fixedpoint-bijection` — 完備束の不動点から全単射を得る
- `finite-hall-marriage` — 有限集合族の相異なる代表元
- `order-extension` — 半順序の全順序への拡張
- `sequence-power-cardinality` — 自然数列全体と自然数の冪集合の濃度
- `cantor` — 実数を数列として列挙できるか
- `one-point-compactification` — 一点コンパクト化の存在と一意性
- `compact-closed-equivalence` — コンパクト空間のHausdorff商の判定
- `two-involutions-dihedral` — 二つの対合で生成される群
- `goursat-subgroups` — 直積群の部分群と共通の商
- `gauss-primitive-polynomials` — 一般の可換環の内容イデアルとGaussの補題
- `eisenstein-irreducibility` — 素イデアルに関するEisensteinの既約判定法
- `primes-two-residue-classes` — 4を法とする素数の二つの無限族
- `real-complex-automorphisms` — 実数体と複素数体の自己同型
- `nonarchimedean-rational-functions` — 非Archimedes順序体の構成
- `kuratowski-metric-embedding` — 任意の距離空間の函数空間への等長埋込み
- `uncountable-product-sequences` — 点列で閉包を判定できないコンパクト空間
- `ultrafilter-limit-functional` — 超フィルターによる有界数列の極限の延長

有限Hall定理の無限族への拡張，より一般の順序体や超フィルターの理論などは対応する後続篇との依存関係・重複を見ながら発展させる．Dirichletの定理や高次元の同相分類等は，初等的な応用問題に不必要に組み込まない．

## 具体例・反例として維持（13題）

- `projection` — 一般の有限制約最小ノルム問題を functional-integral で扱ったため，最良近似の具体的計算を保持する．
- `nonunique-factorization` — 一意分解性の破れを示す古典的反例であり，特定の整数環と元の選択に意義がある．
- `fubini-order` — 絶対可積分性を除いたときの積分順序交換の失敗を数値まで示す反例．
- `moving-spike` — 優収束定理の仮定の破れを示す具体的な連続函数列の反例．
- `incomplete-boundedness` — 完備性を除いた一様有界性の失敗を示す反例．一般の不完備空間が同じ性質を持つとは断定しない．
- `network-cut` — 一般の最大流最小カット定理は本文にあり，容量を指定した具体的応用として残す．
- `implicit-node` — 陰函数定理が使える点と，特異点における実際の失敗とを一つの曲線で比較する．
- `last-digits` — 任意の法の合同類の分解と冪写像は crt-square, rsa-crt 等で一般化したので，具体的な巨大冪の計算を保持する．
- `mordell-minus-two` — 代数的整数論を用いて特定のDiophantus方程式を完全に解くこと自体に意義がある．
- `ideal-six` — 元の一意分解の失敗とイデアルの一意分解の回復を同じ元6で比較する．
- `lagrange-distance` — 一般の未定乗数法は本文で扱い，制約付き極値の具体計算を保持する．
- `irrational-power` — 排中律を用いた非構成的存在証明の短い例として保持する．
- `splitting-quartic` — 体の拡大・分解体・Galois群を一つの方程式で計算する具体例として保持する．

## 検査と制約

問題IDの一意性，全80題の監査区分の網羅性，必須項目，数式区切り，参照IDの存在及び参照先ノートの公開可能状態を確認した．各改訂で論証を記述したが，全80題の独立した数学的査読，外部文献との直接照合，正式なサイトビルド及びブラウザ検査は未実施である．原稿専用ブランチに保存し，公開は別途指示に従う．
