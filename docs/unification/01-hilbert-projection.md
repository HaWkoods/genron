# Hilbert空間の射影定理による最良近似と表現の統一

統合理論ノート 1（編集用草稿）．中心定理：閉部分空間への直交射影（K-000879），直交射影の線形性（K-000880）．内積は第一変数に線形とする．

## 命題（射影定理）

Hilbert空間 $H$ の閉線形部分空間 $M$ に対し，任意の $x\in H$ は一意に $x=m+z$（$m\in M,z\in M^\perp$）と表される．さらに任意の $u\in M$ について
$$\|x-u\|^2=\|z\|^2+\|m-u\|^2.$$
従って $m=P_Mx$ は唯一の最良近似元である．この定理を以下で用いる．

## 命題（有限次元最小二乗法）

$A:\mathbb K^n\to\mathbb K^m$ を線形写像，$b\in\mathbb K^m$ とする．$\|Ax-b\|^2$ を最小にする $x$ が存在し，その必要十分条件は
$$A^*Ax=A^*b$$
である．解は $x_0+\ker A$ をなし，そのうち最小ノルムの解が一意に存在する．特に $A$ が単射なら $x=(A^*A)^{-1}A^*b$ である．

証明．$M=\operatorname{Im}A$ は有限次元なので閉である．射影定理により $Ax=P_Mb$ が最小化の必要十分条件となる．これは $b-Ax\perp M$，すなわち $A^*(b-Ax)=0$ と同値である．$P_Mb\in M$ なので解 $x_0$ が存在する．解の差は $\ker A$ に属する．$x_0=P_{\ker A}x_0+z$ と分解すると解集合は $z+\ker A$ となり，Pythagorasの等式から $z$ が唯一の最小ノルム解である．単射なら $\langle A^*Ax,x\rangle=\|Ax\|^2$ より $A^*A$ は単射で，有限次元性から可逆である．

例．実数のデータ $(t_i,y_i)$ に対し $y_i\simeq a+bt_i$ とする．$\bar t,\bar y$ を平均とし，$t_i$ が全て等しくないなら，定数列と中心化した列 $(t_i-\bar t)_i$ が直交するので
$$b=\frac{\sum_i(t_i-\bar t)(y_i-\bar y)}{\sum_i(t_i-\bar t)^2},\qquad a=\bar y-b\bar t.$$
これは正規方程式を直交基底で解いたものである．

## 命題（Rieszの表現定理）

連続線形汎函数 $\ell:H\to\mathbb K$ に対し，$\ell(x)=\langle x,y\rangle$ を全ての $x$ について満たす $y$ が一意に存在し，$\|\ell\|=\|y\|$ である（K-000905）．

証明．$\ell=0$ は明らか．$M=\ker\ell$ は閉部分空間である．$\ell(v)\ne0$ なる $v$ を取り，$z=v-P_Mv$ とおけば $z\in M^\perp$，$\ell(z)=\ell(v)\ne0$．任意の $x$ について $x-\ell(x)z/\ell(z)\in M$ であるから
$$\langle x,z\rangle=\ell(x)\|z\|^2/\ell(z).$$
従って $y=\overline{\ell(z)}z/\|z\|^2$ が求める元である．一意性は二つの表示の差をその差自身と内積することから従う．Cauchy–Schwarzの不等式と $x=y/\|y\|$ への適用によりノルムの等式を得る．

## 命題（二次可積分確率変数の条件付き期待値）

確率空間 $(\Omega,\mathcal F,P)$，部分 $\sigma$-加法族 $\mathcal G$，実数値 $X\in L^2(\mathcal F)$ を取る．$L^2(\mathcal G)$ への直交射影 $Y$ は $\mathbb E[X\mid\mathcal G]$ に一致し，任意の $V\in L^2(\mathcal G)$ について
$$\mathbb E[(X-V)^2]=\mathbb E[(X-Y)^2]+\mathbb E[(Y-V)^2]$$
が成立する（K-001839）．

証明．自然な等長埋込み $L^2(\mathcal G)\to L^2(\mathcal F)$ の像は，前者の完備性により閉である．射影定理によって $X-Y$ はこの像と直交する．特に $B\in\mathcal G$ に対して $\mathbf1_B$ は二次可積分なので $\int_B Y\,dP=\int_B X\,dP$．確率測度の有限性とCauchy–Schwarzにより $X,Y$ は可積分であるから条件付き期待値の定義を満たす（K-001832）．誤差の等式はPythagorasの等式そのものである．

## 命題（Lax–Milgramの定理：有界強圧的形式）

$H$ を実Hilbert空間とする．双線形形式 $a:H\times H\to\mathbb R$ が $|a(u,v)|\le C\|u\|\|v\|$，$a(u,u)\ge c\|u\|^2$（$c>0$）を満たすとする．任意の連続線形汎函数 $\ell$ に対し $a(u,v)=\ell(v)$（全ての $v\in H$）を満たす $u$ が一意に存在し，$\|u\|\le\|\ell\|/c$．

証明．Riesz表示により有界線形作用素 $A$ を $a(u,v)=\langle Au,v\rangle$ で定める．強圧性より $\|Au\|\ge c\|u\|$ であるから単射で，像は閉である（$Au_n$ が収束すれば $u_n$ はCauchy列になる）．$w\perp\operatorname{Im}A$ なら $a(w,w)=0$ であり $w=0$．射影定理から閉像は $H$ 全体である．$\ell(v)=\langle f,v\rangle$ と表現し $Au=f$ を解けばよい．

## 統一の内容と限界

最小二乗法は像への射影，Riesz表示は核の直交補への射影，条件付き期待値は可測部分空間への射影，Lax–Milgramは閉像の直交補の消滅として理解される．像が閉でない一般の作用素の最小二乗問題には解が存在しないことがある．例えば $\ell^2$ 上の $A(x)_n=x_n/n$ と $b_n=1/n$ では有限切断により誤差の下限は零だが $Ax=b$ は解を持たない．

## 検証状況

編集用草稿．中心定理及び明示した恒久IDは原稿専用ブランチの台帳と照合した．正式なノート・知識番号，直接依存の全件登録，所蔵文献照合，独立査読，機械検査，Web公開は未実施．
