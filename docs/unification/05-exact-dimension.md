# 短完全列における次元の加法性による代数的不変量の統一

統合理論ノート 5（編集用草稿）．既存の短完全列 K-000536，商空間の次元公式 K-000635，線形写像の次元公式 K-000637 に基づく．体を $K$ とする．

## 命題（短完全列における次元の加法性）

有限次元 $K$ 線形空間の短完全列
$$0\longrightarrow U\xrightarrow{i}V\xrightarrow{p}W\longrightarrow0$$
に対して $\dim V=\dim U+\dim W$．

証明．$U$ の基底 $(u_i)$ と $W$ の基底 $(w_j)$ を取り，各 $w_j$ の逆像 $v_j$ を選ぶ．$(i(u_i),v_j)$ が $V$ の基底である．実際，線形関係式に $p$ を作用させれば $v_j$ の係数は零となり，$i$ の単射性から残る係数も零となる．任意の $v$ に対して $p(v)$ を $(w_j)$ で表し対応する $v_j$ の結合を引けば $\ker p=\operatorname{Im}i$ に入るから生成性が従う．

## 命題（階数・退化次数定理と次元の包含排除）

有限次元線形空間 $V$ からの線形写像 $T:V\to W$ に対して
$$\dim V=\dim\ker T+\dim\operatorname{Im}T.$$
また有限次元部分空間 $A,B$ について
$$\dim(A+B)=\dim A+\dim B-\dim(A\cap B).$$

証明．第一の式は $0\to\ker T\to V\to\operatorname{Im}T\to0$ に適用する．第二の式は
$$0\to A\cap B\xrightarrow{x\mapsto(x,-x)}A\oplus B\xrightarrow{(a,b)\mapsto a+b}A+B\to0$$
に適用する．後者の核は $a=-b\in A\cap B$ の組に等しいから完全である．

## 命題（有限完全列の交代和）

有限次元線形空間の完全列 $0\to V_m\to\cdots\to V_0\to0$ に対して
$$\sum_{j=0}^m(-1)^j\dim V_j=0.$$

証明．微分を $d_j:V_j\to V_{j-1}$ とし，端の零写像を補う．$B_j=\operatorname{Im}d_{j+1}=\ker d_j$ とおけば各 $j$ において $0\to B_j\to V_j\to B_{j-1}\to0$ は完全である．端の $B_{-1},B_m$ は零であり，$\dim V_j=\dim B_j+\dim B_{j-1}$ の交代和は相殺する．

## 命題（Euler–Poincaréの公式）

有限次元線形空間からなる有界鎖複体 $(C_j,d_j)$ に対し，
$$\sum_j(-1)^j\dim C_j=\sum_j(-1)^j\dim H_j(C).$$

証明．$Z_j=\ker d_j$，$B_j=\operatorname{Im}d_{j+1}$，$H_j=Z_j/B_j$ とする．二つの短完全列
$$0\to Z_j\to C_j\to B_{j-1}\to0,\qquad0\to B_j\to Z_j\to H_j\to0$$
から $\dim C_j=\dim B_j+\dim H_j+\dim B_{j-1}$ を得る．交代和を取れば境界項が相殺する．

例．有限連結グラフの頂点数を $v$，辺数を $e$ とする．辺に向きを入れ，$C_1=K^e,C_0=K^v$，各辺の境界を終点から始点を引いたものとする．$H_0$ の次元は1である（連結性から任意の二頂点の差が境界に属し，係数の総和が境界上零である）．$C_2=0$ なので $H_1=\ker d_1$．Euler–Poincaréの公式は $\dim H_1=e-v+1$ を与える．

## 命題（短完全列のEuler標数の加法性）

有限次元有界鎖複体の短完全列 $0\to A_\bullet\to B_\bullet\to C_\bullet\to0$（K-001142）に対し
$$\chi(H_\bullet(B))=\chi(H_\bullet(A))+\chi(H_\bullet(C)),\qquad\chi(H_\bullet(X))=\sum_j(-1)^j\dim H_j(X).$$

証明．各次数で次元の加法性を適用し，交代和を取る．各複体にEuler–Poincaréの公式を適用すればよい．長完全列を必要としない証明である．

## 統一の内容と限界

核と像，部分空間の交わりと和，ホモロジーは完全列によって結ばれる．加法的不変量としての次元を取ることで，一連の公式が得られる．無限次元の交代和は一般には定義できない．また一般の環上では短完全列が分裂するとは限らない（例：$0\to\mathbb Z\xrightarrow{\times2}\mathbb Z\to\mathbb Z/2\mathbb Z\to0$）．加法的不変量と分裂は区別すべきである．

## 検証状況

編集用草稿．中心定理及び明示した恒久IDは原稿専用ブランチの台帳と照合した．正式なノート・知識番号，直接依存の全件登録，所蔵文献照合，独立査読，機械検査，Web公開は未実施．
