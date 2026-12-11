import Lean
set_option warningAsError true
namespace Genron.N2
universe u v w

/- K-000018,021,023,024,026,027,028:
   Explicit hypotheses of a set-theoretic model, NOT new Lean axioms.
   Separation/replacement range over Lean predicates; this is a semantic
   formulation, not a first-order ZF axiom-schema encoding. -/
structure SetTheory (V : Type u) where
  mem : V → V → Prop
  ext : ∀ a b, (∀ x, mem x a ↔ mem x b) → a = b
  empty : V
  empty_spec : ∀ x, ¬ mem x empty
  pair : V → V → V
  pair_spec : ∀ x a b, mem x (pair a b) ↔ x = a ∨ x = b
  sep : V → (V → Prop) → V
  sep_spec : ∀ x a p, mem x (sep a p) ↔ mem x a ∧ p x
  union : V → V
  union_spec : ∀ x a, mem x (union a) ↔ ∃ b, mem b a ∧ mem x b
  power : V → V
  power_spec : ∀ x a, mem x (power a) ↔ ∀ y, mem y x → mem y a
  replace : V → (V → V → Prop) → V
  replace_spec : ∀ a p, (∀ x, mem x a → ∃ y, p x y ∧ ∀ z, p x z → z = y) →
    ∀ y, mem y (replace a p) ↔ ∃ x, mem x a ∧ p x y

-- K-000025 Russell's argument in the untyped membership model.
theorem k000025_no_universal {V : Type u} (M : SetTheory V) :
    ¬ ∃ a, ∀ x, M.mem x a := by
  intro ⟨a,ha⟩
  let r := M.sep a (fun x => ¬ M.mem x x)
  have h : M.mem r r ↔ M.mem r a ∧ ¬ M.mem r r := M.sep_spec r a _
  have hn : ¬ M.mem r r := fun hr => (h.mp hr).2 hr
  exact hn (h.mpr ⟨ha r,hn⟩)

-- K-000032 actual Kuratowski pair in the same model.
def k000032_pair {V : Type u} (M : SetTheory V) (a b : V) :=
  M.pair (M.pair a a) (M.pair a b)

theorem pair_congr {V : Type u} (M : SetTheory V) (a b c d : V)
    (h : M.pair a b = M.pair c d) :
    (a = c ∨ a = d) ∧ (b = c ∨ b = d) ∧
    (c = a ∨ c = b) ∧ (d = a ∨ d = b) := by
  have e : ∀ x, (x = a ∨ x = b) ↔ (x = c ∨ x = d) := by
    intro x
    rw [← M.pair_spec, ← M.pair_spec, h]
  exact ⟨(e a).mp (Or.inl rfl), (e b).mp (Or.inr rfl),
    (e c).mpr (Or.inl rfl), (e d).mpr (Or.inr rfl)⟩

theorem k000032_pair_inj {V : Type u} (M : SetTheory V) (a b c d : V) :
    k000032_pair M a b = k000032_pair M c d ↔ a = c ∧ b = d := by
  constructor
  · intro h
    have H := pair_congr M _ _ _ _ h
    have hac : a = c := by
      cases H.1 with
      | inl e =>
        have h1 := pair_congr M _ _ _ _ e
        exact h1.1.elim id id
      | inr e =>
        have h1 := pair_congr M _ _ _ _ e
        exact (h1.2.2.1.elim id id).symm
    subst c
    have hbd : b = d := by
      cases H.2.1 with
      | inl e =>
        have hb : b = a := ((pair_congr M _ _ _ _ e).2.1).elim id id
        cases H.2.2.2 with
        | inl e' =>
          have hd := ((pair_congr M _ _ _ _ e').2.1).elim id id
          exact hb.trans hd.symm
        | inr e' =>
          have hd := ((pair_congr M _ _ _ _ e').2.1)
          exact hd.elim (fun hda => hb.trans hda.symm) Eq.symm
      | inr e =>
        have hb := (pair_congr M _ _ _ _ e).2.1
        cases hb with
        | inl hba =>
          have hd := (pair_congr M _ _ _ _ e).2.2.2
          exact hd.elim (fun hda => hba.trans hda.symm) Eq.symm
        | inr hbd => exact hbd
    exact ⟨rfl,hbd⟩
  · intro ⟨rfl,rfl⟩
    rfl

/- Typed interpretation for the remaining ordinary set/function theory.
   These theorems are NOT a proof of equivalence with SetTheory above. -/
def S (α : Type u) := α → Prop
def sub {α : Type u} (a b : S α) := ∀ x, a x → b x
def empty {α : Type u} : S α := fun _ => False
def un {α : Type u} (a b : S α) : S α := fun x => a x ∨ b x
def inter {α : Type u} (a b : S α) : S α := fun x => a x ∧ b x
def diff {α : Type u} (a b : S α) : S α := fun x => a x ∧ ¬ b x
def singleton {α : Type u} (a : α) : S α := fun x => x = a
def power {α : Type u} (a : S α) : S (S α) := fun b => sub b a

theorem k000018_ext {α : Type u} (a b : S α) (h : ∀ x, a x ↔ b x) : a = b :=
  funext (fun x => propext (h x))
def k000019_proper {α : Type u} (a b : S α) := sub a b ∧ a ≠ b
theorem k000020_refl {α : Type u} (a : S α) : sub a a := fun _ h => h
theorem k000020_trans {α : Type u} (a b c : S α) (h : sub a b) (g : sub b c) : sub a c :=
  fun x hx => g x (h x hx)
theorem k000020_antisymm {α : Type u} (a b : S α) : a = b ↔ sub a b ∧ sub b a :=
  ⟨fun h => h ▸ ⟨k000020_refl a,k000020_refl a⟩,
    fun h => k000018_ext a b (fun x => ⟨h.1 x,h.2 x⟩)⟩
theorem k000021_empty_unique {α : Type u} (a : S α) (h : ∀ x, ¬ a x) : a = empty :=
  k000018_ext a empty (fun x => ⟨h x,False.elim⟩)
theorem k000022_empty_sub {α : Type u} (a : S α) : sub empty a := fun _ h => False.elim h
theorem k000022_nonempty {α : Type u} (a : S α) : a ≠ empty ↔ ∃ x, a x := by
  classical
  constructor
  · intro h
    apply Classical.byContradiction
    intro hn
    apply h
    exact k000021_empty_unique a (fun x hx => hn ⟨x,hx⟩)
  · intro ⟨x,hx⟩ h
    exact (h ▸ hx : empty x)

-- K-000023–024,026–029 typed constructions
def k000023_pair {α : Type u} (a b : α) : S α := fun x => x = a ∨ x = b
def k000024_sep {α : Type u} (a p : S α) : S α := inter a p
def k000026_union {α : Type u} (c : S (S α)) : S α := fun x => ∃ a, c a ∧ a x
def k000028_replace {α : Type u} {β : Type v} (a : S α) (p : α → β → Prop) : S β :=
  fun y => ∃ x, a x ∧ p x y

-- K-000030 set-operation laws; all equalities are pointwise logical equivalences.
theorem k000030_un_comm {α : Type u} (a b : S α) : un a b = un b a := by
  apply k000018_ext; intro x; exact or_comm
theorem k000030_inter_comm {α : Type u} (a b : S α) : inter a b = inter b a := by
  apply k000018_ext; intro x; exact and_comm
theorem k000030_un_assoc {α : Type u} (a b c : S α) : un (un a b) c = un a (un b c) := by
  apply k000018_ext; intro x; exact or_assoc
theorem k000030_inter_assoc {α : Type u} (a b c : S α) : inter (inter a b) c = inter a (inter b c) := by
  apply k000018_ext; intro x; exact and_assoc
theorem k000030_un_idem {α : Type u} (a : S α) : un a a = a := by
  apply k000018_ext; intro x; exact ⟨fun h => h.elim id id,Or.inl⟩
theorem k000030_inter_idem {α : Type u} (a : S α) : inter a a = a := by
  apply k000018_ext; intro x; exact ⟨And.left,fun h => ⟨h,h⟩⟩
theorem k000030_inter_dist {α : Type u} (a b c : S α) :
    inter a (un b c) = un (inter a b) (inter a c) := by
  apply k000018_ext; intro x; unfold inter un; grind
theorem k000030_un_dist {α : Type u} (a b c : S α) :
    un a (inter b c) = inter (un a b) (un a c) := by
  apply k000018_ext; intro x; unfold inter un; grind
theorem k000030_absorb1 {α : Type u} (a b : S α) : inter a (un a b) = a := by
  apply k000018_ext; intro x; unfold inter un; grind
theorem k000030_absorb2 {α : Type u} (a b : S α) : un a (inter a b) = a := by
  apply k000018_ext; intro x; unfold inter un; grind
theorem k000030_un_empty {α : Type u} (a : S α) : un a empty = a := by
  apply k000018_ext; intro x; unfold un empty; grind
theorem k000030_inter_empty {α : Type u} (a : S α) : inter a empty = empty := by
  apply k000018_ext; intro x; unfold inter empty; grind
theorem k000030_diff_self {α : Type u} (a : S α) : diff a a = empty := by
  apply k000018_ext; intro x; unfold diff empty; grind
theorem k000030_sub_inter {α : Type u} (a b : S α) : sub a b ↔ inter a b = a := by
  constructor
  · intro h; apply k000018_ext; intro x; exact ⟨And.left,fun hx => ⟨hx,h x hx⟩⟩
  · intro h x hx
    have hx' : inter a b x := h.symm ▸ hx
    exact hx'.2
theorem k000030_sub_un {α : Type u} (a b : S α) : sub a b ↔ un a b = b := by
  constructor
  · intro h; apply k000018_ext; intro x; exact ⟨fun hx => hx.elim (h x) id,Or.inr⟩
  · intro h x hx
    exact h ▸ (Or.inl hx : un a b x)

theorem k000031_complement_un {α : Type u} (a e : S α) (h : sub a e) : un a (diff e a) = e := by
  apply k000018_ext; intro x; unfold un diff; have hx := h x; grind
theorem k000031_complement_inter {α : Type u} (a e : S α) : inter a (diff e a) = empty := by
  apply k000018_ext; intro x; unfold inter diff empty; grind
theorem k000031_complement_twice {α : Type u} (a e : S α) (h : sub a e) : diff e (diff e a) = a := by
  apply k000018_ext; intro x; unfold diff; have hx := h x; grind
theorem k000031_demorgan1 {α : Type u} (a b e : S α) : diff e (un a b) = inter (diff e a) (diff e b) := by
  apply k000018_ext; intro x; unfold diff un inter; grind
theorem k000031_demorgan2 {α : Type u} (a b e : S α) : diff e (inter a b) = un (diff e a) (diff e b) := by
  apply k000018_ext; intro x; unfold diff un inter; grind

def k000033_prod {α : Type u} {β : Type v} (a : S α) (b : S β) : S (α × β) :=
  fun x => a x.1 ∧ b x.2
theorem k000033_prod_empty {α : Type u} {β : Type v} (a : S α) (b : S β) :
    k000033_prod a b = empty ↔ a = empty ∨ b = empty := by
  classical
  constructor
  · intro h
    by_cases ha : a = empty
    · exact Or.inl ha
    · right
      apply k000021_empty_unique
      intro y hy
      obtain ⟨x,hx⟩ := (k000022_nonempty a).mp ha
      exact (h ▸ (show k000033_prod a b (x,y) from ⟨hx,hy⟩) : empty (x,y))
  · intro h
    apply k000021_empty_unique
    intro x hx
    cases h with
    | inl ha => exact (ha ▸ hx.1 : empty x.1)
    | inr hb => exact (hb ▸ hx.2 : empty x.2)

-- K-000034 graph representation and uniqueness
def graph {α : Type u} {β : Type v} (f : α → β) : α → β → Prop := fun x y => f x = y
theorem k000034_graph_unique {α : Type u} {β : Type v} (f : α → β) (x : α) :
    ∃ y, graph f x y ∧ ∀ z, graph f x z → z = y :=
  ⟨f x,rfl,fun _ h => h.symm⟩
theorem k000034_graph_ext {α : Type u} {β : Type v} (f g : α → β)
    (h : ∀ x y, graph f x y ↔ graph g x y) : f = g :=
  funext (fun x => ((h x (f x)).mp rfl).symm)

-- K-000035 unique specification; choice in Lean used to realize unique existence.
theorem k000035_spec {α : Type u} {β : Type v} (p : α → β → Prop)
    (h : ∀ x, ∃ y, p x y ∧ ∀ z, p x z → z = y) :
    ∃ f : α → β, (∀ x, p x (f x)) ∧ ∀ g : α → β, (∀ x, p x (g x)) → g = f := by
  let f := fun x => Classical.choose (h x)
  exact ⟨f,fun x => (Classical.choose_spec (h x)).1,
    fun g hg => funext (fun x => (Classical.choose_spec (h x)).2 (g x) (hg x))⟩
theorem k000035_empty_domain {β : Type v} : ∃ f : Empty → β, ∀ g : Empty → β, g = f :=
  ⟨Empty.elim,fun _ => funext (fun x => Empty.elim x)⟩
theorem k000035_empty_target {α : Type u} (a : α) : ¬ Nonempty (α → Empty) :=
  fun ⟨f⟩ => Empty.elim (f a)

-- K-000036
def comp {α : Type u} {β : Type v} {γ : Type w} (g : β → γ) (f : α → β) := fun x => g (f x)
theorem k000036_id {α : Type u} {β : Type v} (f : α → β) :
    comp id f = f ∧ comp f id = f := ⟨rfl,rfl⟩
theorem k000036_assoc {α : Type u} {β : Type v} {γ : Type w} {δ : Type}
    (f : α → β) (g : β → γ) (h : γ → δ) : comp h (comp g f) = comp (comp h g) f := rfl

-- K-000037–038
def image {α : Type u} {β : Type v} (f : α → β) (a : S α) : S β :=
  fun y => ∃ x, a x ∧ f x = y
def preimage {α : Type u} {β : Type v} (f : α → β) (b : S β) : S α := fun x => b (f x)
def full {α : Type u} : S α := fun _ => True
theorem k000038_image_un {α : Type u} {β : Type v} (f : α → β) (a b : S α) :
    image f (un a b) = un (image f a) (image f b) := by
  apply k000018_ext; intro y; unfold image un; grind
theorem k000038_image_inter {α : Type u} {β : Type v} (f : α → β) (a b : S α) :
    sub (image f (inter a b)) (inter (image f a) (image f b)) := by
  intro y ⟨x,h,hxy⟩
  exact ⟨⟨x,h.1,hxy⟩,⟨x,h.2,hxy⟩⟩
theorem k000038_preimage_un {α : Type u} {β : Type v} (f : α → β) (a b : S β) :
    preimage f (un a b) = un (preimage f a) (preimage f b) := rfl
theorem k000038_preimage_inter {α : Type u} {β : Type v} (f : α → β) (a b : S β) :
    preimage f (inter a b) = inter (preimage f a) (preimage f b) := rfl
theorem k000038_preimage_diff {α : Type u} {β : Type v} (f : α → β) (a b : S β) :
    preimage f (diff a b) = diff (preimage f a) (preimage f b) := rfl
theorem k000038_sub_preimage_image {α : Type u} {β : Type v} (f : α → β) (a : S α) :
    sub a (preimage f (image f a)) := fun x hx => ⟨x,hx,rfl⟩
theorem k000038_image_preimage {α : Type u} {β : Type v} (f : α → β) (b : S β) :
    image f (preimage f b) = inter b (image f full) := by
  apply k000018_ext; intro y
  constructor
  · intro ⟨x,h,hxy⟩; exact ⟨hxy ▸ h,⟨x,True.intro,hxy⟩⟩
  · intro ⟨hy,x,_,hxy⟩; exact ⟨x,(show b (f x) from hxy.symm ▸ hy),hxy⟩

-- K-000039–041
def inj {α : Type u} {β : Type v} (f : α → β) := ∀ x y, f x = f y → x = y
def surj {α : Type u} {β : Type v} (f : α → β) := ∀ y, ∃ x, f x = y
def bij {α : Type u} {β : Type v} (f : α → β) := inj f ∧ surj f
theorem k000039_surj_image {α : Type u} {β : Type v} (f : α → β) : surj f ↔ image f full = full := by
  constructor
  · intro h; apply k000018_ext; intro y
    exact ⟨fun _ => True.intro,fun _ => Exists.elim (h y) (fun x hx => ⟨x,True.intro,hx⟩)⟩
  · intro h y
    have hy : image f full y := h.symm ▸ True.intro
    obtain ⟨x,_,hx⟩ := hy
    exact ⟨x,hx⟩
theorem k000040_inj_comp {α : Type u} {β : Type v} {γ : Type w} (f : α → β) (g : β → γ)
    (hf : inj f) (hg : inj g) : inj (comp g f) :=
  fun x y h => hf x y (hg (f x) (f y) h)
theorem k000040_surj_comp {α : Type u} {β : Type v} {γ : Type w} (f : α → β) (g : β → γ)
    (hf : surj f) (hg : surj g) : surj (comp g f) := by
  intro z; obtain ⟨y,hy⟩ := hg z; obtain ⟨x,hx⟩ := hf y
  exact ⟨x,(congrArg g hx).trans hy⟩
theorem k000040_inj_cancel {α : Type u} {β : Type v} {γ : Type w} (f : α → β) (g : β → γ)
    (h : inj (comp g f)) : inj f := fun x y he => h x y (congrArg g he)
theorem k000040_surj_cancel {α : Type u} {β : Type v} {γ : Type w} (f : α → β) (g : β → γ)
    (h : surj (comp g f)) : surj g := fun z => Exists.elim (h z) (fun x hx => ⟨f x,hx⟩)
theorem k000041_inverse {α : Type u} {β : Type v} (f : α → β) :
    bij f ↔ ∃ g : β → α, (∀ x, g (f x) = x) ∧ (∀ y, f (g y) = y) := by
  constructor
  · intro ⟨hi,hs⟩
    let g := fun y => Classical.choose (hs y)
    have hr : ∀ y, f (g y) = y := fun y => Classical.choose_spec (hs y)
    exact ⟨g,fun x => hi _ _ (hr (f x)),hr⟩
  · intro ⟨g,hl,hr⟩
    exact ⟨fun x y h => (hl x).symm.trans ((congrArg g h).trans (hl y)),fun y => ⟨g y,hr y⟩⟩
theorem k000041_inverse_unique {α : Type u} {β : Type v} (f : α → β) (g h : β → α)
    (hg : ∀ x, g (f x) = x) (hh : ∀ y, f (h y) = y) : g = h :=
  funext (fun y => (congrArg g (hh y)).symm.trans (hg (h y)))

-- K-000042–043
def k000042_inclusion {α : Type u} (a : S α) : Subtype a → α := Subtype.val
def k000042_restrict {α : Type u} {β : Type v} (a : S α) (f : α → β) : Subtype a → β := fun x => f x.val
def k000042_corestrict {α : Type u} {β : Type v} (f : α → β) (b : S β)
    (h : ∀ x, b (f x)) : α → Subtype b := fun x => ⟨f x,h x⟩
theorem k000043_product_universal {α : Type u} {β : Type v} {γ : Type w} (f : γ → α) (g : γ → β) :
    ∃ h : γ → α × β, (∀ x, (h x).1 = f x ∧ (h x).2 = g x) ∧
      ∀ k : γ → α × β, (∀ x, (k x).1 = f x ∧ (k x).2 = g x) → k = h := by
  refine ⟨fun x => (f x,g x),fun _ => ⟨rfl,rfl⟩,?_⟩
  intro k hk
  funext x
  exact Prod.ext (hk x).1 (hk x).2

-- K-000044–046 indexed family, relative intersection and union
def familyRange {ι : Type u} {α : Type v} (a : ι → S α) : S (S α) := image a full
def iunion {ι : Type u} {α : Type v} (a : ι → S α) : S α := fun x => ∃ i, a i x
def iinter {ι : Type u} {α : Type v} (e : S α) (a : ι → S α) : S α := fun x => e x ∧ ∀ i, a i x
theorem k000045_union_range {ι : Type u} {α : Type v} (a : ι → S α) :
    iunion a = k000026_union (familyRange a) := by
  apply k000018_ext; intro x
  constructor
  · intro ⟨i,hi⟩; exact ⟨a i,⟨i,True.intro,rfl⟩,hi⟩
  · intro ⟨b,⟨i,_,he⟩,hb⟩; exact ⟨i,he.symm ▸ hb⟩
theorem k000045_inter_independent {ι : Type u} {α : Type v} (a : ι → S α) (e f : S α)
    (i : ι) (he : ∀ j, sub (a j) e) (hf : ∀ j, sub (a j) f) : iinter e a = iinter f a := by
  apply k000018_ext; intro x
  exact ⟨fun h => ⟨hf i x (h.2 i),h.2⟩,fun h => ⟨he i x (h.2 i),h.2⟩⟩
theorem k000045_empty_inter {α : Type u} (e : S α) (a : Empty → S α) : iinter e a = e :=
  k000018_ext _ _ (fun _ => ⟨And.left,fun h => ⟨h,fun i => Empty.elim i⟩⟩)
theorem k000046_preimage_union {ι : Type u} {α : Type v} {β : Type w} (f : α → β) (a : ι → S β) :
    preimage f (iunion a) = iunion (fun i => preimage f (a i)) := rfl
theorem k000046_preimage_inter {ι : Type u} {α : Type v} {β : Type w} (f : α → β) (e : S β) (a : ι → S β) :
    preimage f (iinter e a) = iinter (preimage f e) (fun i => preimage f (a i)) := rfl
theorem k000046_demorgan1 {ι : Type u} {α : Type v} (e : S α) (a : ι → S α) :
    diff e (iunion a) = iinter e (fun i => diff e (a i)) := by
  apply k000018_ext; intro x
  exact ⟨fun h => ⟨h.1,fun i => ⟨h.1,fun hi => h.2 ⟨i,hi⟩⟩⟩,
    fun h => ⟨h.1,fun ⟨i,hi⟩ => (h.2 i).2 hi⟩⟩
theorem k000046_demorgan2 {ι : Type u} {α : Type v} (e : S α) (a : ι → S α) :
    diff e (iinter e a) = iunion (fun i => diff e (a i)) := by
  classical
  apply k000018_ext; intro x
  constructor
  · intro h
    have hn : ¬ ∀ i, a i x := fun ha => h.2 ⟨h.1,ha⟩
    apply Classical.byContradiction
    intro hc
    apply hn
    intro i
    apply Classical.byContradiction
    intro hi
    exact hc ⟨i,h.1,hi⟩
  · intro ⟨i,he,hi⟩
    exact ⟨he,fun h => hi (h.2 i)⟩

-- K-000047–049 dependent products and disjoint unions
def product {ι : Type u} (a : ι → Type v) := (i : ι) → a i
theorem k000047_empty_product (a : Empty → Type v) :
    ∃ f : product a, ∀ g : product a, g = f :=
  ⟨fun i => Empty.elim i,fun _ => funext (fun i => Empty.elim i)⟩
theorem k000047_empty_factor {ι : Type u} (a : ι → Type v) (i : ι) (h : a i → False) :
    ¬ Nonempty (product a) := fun ⟨f⟩ => h (f i)
theorem k000048_product_universal {ι : Type u} {x : Type w} (a : ι → Type v) (g : (i : ι) → x → a i) :
    ∃ f : x → product a, (∀ t i, f t i = g i t) ∧
      ∀ h : x → product a, (∀ t i, h t i = g i t) → h = f :=
  ⟨fun t i => g i t,fun _ _ => rfl,fun _ hh => funext (fun t => funext (hh t))⟩
def disjointUnion {ι : Type u} (a : ι → Type v) := Sigma a
theorem k000049_union_universal {ι : Type u} {x : Type w} (a : ι → Type v) (g : (i : ι) → a i → x) :
    ∃ f : disjointUnion a → x, (∀ i t, f ⟨i,t⟩ = g i t) ∧
      ∀ h : disjointUnion a → x, (∀ i t, h ⟨i,t⟩ = g i t) → h = f :=
  ⟨fun z => g z.1 z.2,fun _ _ => rfl,fun _ hh => funext (fun z => hh z.1 z.2)⟩

-- K-000050–052
def Rel (α : Type u) (β : Type v) := α → β → Prop
def relInv {α : Type u} {β : Type v} (r : Rel α β) : Rel β α := fun y x => r x y
def relComp {α : Type u} {β : Type v} {γ : Type w} (s : Rel β γ) (r : Rel α β) : Rel α γ :=
  fun x z => ∃ y, r x y ∧ s y z
theorem k000051_assoc {α : Type u} {β : Type v} {γ : Type w} {δ : Type}
    (r : Rel α β) (s : Rel β γ) (t : Rel γ δ) : relComp t (relComp s r) = relComp (relComp t s) r := by
  funext x z; apply propext
  exact ⟨fun ⟨c,⟨b,hr,hs⟩,ht⟩ => ⟨b,hr,c,hs,ht⟩,
    fun ⟨b,hr,c,hs,ht⟩ => ⟨c,⟨b,hr,hs⟩,ht⟩⟩
structure EqRel {α : Type u} (r : Rel α α) : Prop where
  refl : ∀ x, r x x
  symm : ∀ x y, r x y → r y x
  trans : ∀ x y z, r x y → r y z → r x z

-- K-000053–054 quotient as actual set of classes of a typed universe.
def cls {α : Type u} (r : Rel α α) (x : α) : S α := r x
def classes {α : Type u} (r : Rel α α) : S (S α) := image (cls r) full
def projection {α : Type u} (r : Rel α α) (x : α) : Subtype (classes r) :=
  ⟨cls r x,⟨x,True.intro,rfl⟩⟩
theorem k000053_class_eq {α : Type u} (r : Rel α α) (h : EqRel r) (x y : α) :
    r x y ↔ cls r x = cls r y := by
  constructor
  · intro hxy; apply k000018_ext; intro z
    exact ⟨fun hx => h.trans y x z (h.symm x y hxy) hx,fun hy => h.trans x y z hxy hy⟩
  · intro he
    have hy : cls r y y := h.refl y
    exact (show cls r x y from he.symm ▸ hy)
theorem k000053_class_inter {α : Type u} (r : Rel α α) (h : EqRel r) (x y : α) :
    r x y ↔ ∃ z, cls r x z ∧ cls r y z :=
  ⟨fun hxy => ⟨y,hxy,h.refl y⟩,fun ⟨z,hxz,hyz⟩ => h.trans x z y hxz (h.symm y z hyz)⟩
theorem k000053_projection_surj {α : Type u} (r : Rel α α) : surj (projection r) := by
  intro y
  obtain ⟨x,_,hx⟩ := y.property
  exact ⟨x,Subtype.ext hx⟩
def partition {α : Type u} (c : S (S α)) :=
  (∀ a, c a → ∃ x, a x) ∧
  (∀ a b, c a → c b → (∃ x, a x ∧ b x) → a = b) ∧
  (∀ x, ∃ a, c a ∧ a x)
theorem k000054_classes_partition {α : Type u} (r : Rel α α) (h : EqRel r) : partition (classes r) := by
  refine ⟨?_,?_,?_⟩
  · intro a ⟨x,_,he⟩; exact ⟨x,he ▸ (show cls r x x from h.refl x)⟩
  · intro a b ⟨x,_,ha⟩ ⟨y,_,hb⟩ ⟨z,haz,hbz⟩
    have hr := (k000053_class_inter r h x y).mpr ⟨z,ha.symm ▸ haz,hb.symm ▸ hbz⟩
    exact ha.symm.trans (((k000053_class_eq r h x y).mp hr).trans hb)
  · intro x; exact ⟨cls r x,⟨x,True.intro,rfl⟩,h.refl x⟩
def partitionRel {α : Type u} (c : S (S α)) : Rel α α := fun x y => ∃ a, c a ∧ a x ∧ a y
theorem k000054_partition_equiv {α : Type u} (c : S (S α)) (h : partition c) : EqRel (partitionRel c) := by
  constructor
  · intro x; obtain ⟨a,ha,hx⟩ := h.2.2 x; exact ⟨a,ha,hx,hx⟩
  · intro x y ⟨a,ha,hx,hy⟩; exact ⟨a,ha,hy,hx⟩
  · intro x y z ⟨a,ha,hx,hy⟩ ⟨b,hb,hy',hz⟩
    have he := h.2.1 a b ha hb ⟨y,hy,hy'⟩
    exact ⟨a,ha,hx,he.symm ▸ hz⟩
theorem k000054_partition_recover {α : Type u} (c : S (S α)) (h : partition c) :
    classes (partitionRel c) = c := by
  have eqClass : ∀ a, c a → ∀ x, a x → cls (partitionRel c) x = a := by
    intro a ha x hx
    apply k000018_ext; intro y
    constructor
    · intro ⟨b,hb,hbx,hby⟩
      have he := h.2.1 a b ha hb ⟨x,hx,hbx⟩
      exact he.symm ▸ hby
    · intro hy; exact ⟨a,ha,hx,hy⟩
  apply k000018_ext; intro a
  constructor
  · intro ⟨x,_,he⟩
    obtain ⟨b,hb,hx⟩ := h.2.2 x
    exact ((eqClass b hb x hx).symm.trans he) ▸ hb
  · intro ha
    obtain ⟨x,hx⟩ := h.1 a ha
    exact ⟨x,True.intro,eqClass a ha x hx⟩

-- K-000055 universal property (unique map on actual classes).
theorem k000055_quotient_universal {α : Type u} {β : Type v}
    (r : Rel α α) (h : EqRel r) (f : α → β) :
    (∃ g : Subtype (classes r) → β, (∀ x, g (projection r x) = f x) ∧
      ∀ k : Subtype (classes r) → β, (∀ x, k (projection r x) = f x) → k = g) ↔
    (∀ x y, r x y → f x = f y) := by
  constructor
  · intro ⟨g,hg,_⟩ x y hr
    have he : projection r x = projection r y := Subtype.ext ((k000053_class_eq r h x y).mp hr)
    exact (hg x).symm.trans ((congrArg g he).trans (hg y))
  · intro hf
    let rep := fun z => Classical.choose (k000053_projection_surj r z)
    have hrep : ∀ z, projection r (rep z) = z := fun z => Classical.choose_spec (k000053_projection_surj r z)
    let g := fun z => f (rep z)
    have hg : ∀ x, g (projection r x) = f x := by
      intro x
      apply hf
      apply (k000053_class_eq r h _ _).mpr
      exact congrArg Subtype.val (hrep (projection r x))
    refine ⟨g,hg,?_⟩
    intro k hk; funext z
    exact (congrArg k (hrep z)).symm.trans (hk (rep z))

-- K-000056 standard factorization through quotient and image.
def kernelRel {α : Type u} {β : Type v} (f : α → β) : Rel α α := fun x y => f x = f y
theorem k000056_kernel_equiv {α : Type u} {β : Type v} (f : α → β) : EqRel (kernelRel f) :=
  ⟨fun _ => rfl,fun _ _ h => h.symm,fun _ _ _ h g => h.trans g⟩
theorem k000056_factorization {α : Type u} {β : Type v} (f : α → β) :
    ∃ g : Subtype (classes (kernelRel f)) → Subtype (image f full),
      bij g ∧ ∀ x, (g (projection (kernelRel f) x)).val = f x := by
  let core : α → Subtype (image f full) := fun x => ⟨f x,⟨x,True.intro,rfl⟩⟩
  have hc : ∀ x y, kernelRel f x y → core x = core y := fun _ _ h => Subtype.ext h
  obtain ⟨g,hg,_⟩ := (k000055_quotient_universal (kernelRel f) (k000056_kernel_equiv f) core).mpr hc
  refine ⟨g,⟨?_,?_⟩,fun x => congrArg Subtype.val (hg x)⟩
  · intro a b he
    obtain ⟨x,hx⟩ := k000053_projection_surj (kernelRel f) a
    obtain ⟨y,hy⟩ := k000053_projection_surj (kernelRel f) b
    have hh : f x = f y := by
      have hxy : core x = core y := (hg x).symm.trans ((congrArg g hx).trans (he.trans ((congrArg g hy).symm.trans (hg y))))
      exact congrArg Subtype.val hxy
    have hp : projection (kernelRel f) x = projection (kernelRel f) y :=
      Subtype.ext ((k000053_class_eq (kernelRel f) (k000056_kernel_equiv f) x y).mp hh)
    exact hx.symm.trans (hp.trans hy)
  · intro b
    obtain ⟨x,_,hx⟩ := b.property
    exact ⟨projection (kernelRel f) x,(hg x).trans (Subtype.ext hx)⟩

#print axioms k000025_no_universal
#print axioms pair_congr
#print axioms k000032_pair_inj
#print axioms k000018_ext
#print axioms k000020_refl
#print axioms k000020_trans
#print axioms k000020_antisymm
#print axioms k000021_empty_unique
#print axioms k000022_empty_sub
#print axioms k000022_nonempty
#print axioms k000030_un_comm
#print axioms k000030_inter_comm
#print axioms k000030_un_assoc
#print axioms k000030_inter_assoc
#print axioms k000030_un_idem
#print axioms k000030_inter_idem
#print axioms k000030_inter_dist
#print axioms k000030_un_dist
#print axioms k000030_absorb1
#print axioms k000030_absorb2
#print axioms k000030_un_empty
#print axioms k000030_inter_empty
#print axioms k000030_diff_self
#print axioms k000030_sub_inter
#print axioms k000030_sub_un
#print axioms k000031_complement_un
#print axioms k000031_complement_inter
#print axioms k000031_complement_twice
#print axioms k000031_demorgan1
#print axioms k000031_demorgan2
#print axioms k000033_prod_empty
#print axioms k000034_graph_unique
#print axioms k000034_graph_ext
#print axioms k000035_spec
#print axioms k000035_empty_domain
#print axioms k000035_empty_target
#print axioms k000036_id
#print axioms k000036_assoc
#print axioms k000038_image_un
#print axioms k000038_image_inter
#print axioms k000038_preimage_un
#print axioms k000038_preimage_inter
#print axioms k000038_preimage_diff
#print axioms k000038_sub_preimage_image
#print axioms k000038_image_preimage
#print axioms k000039_surj_image
#print axioms k000040_inj_comp
#print axioms k000040_surj_comp
#print axioms k000040_inj_cancel
#print axioms k000040_surj_cancel
#print axioms k000041_inverse
#print axioms k000041_inverse_unique
#print axioms k000043_product_universal
#print axioms k000045_union_range
#print axioms k000045_inter_independent
#print axioms k000045_empty_inter
#print axioms k000046_preimage_union
#print axioms k000046_preimage_inter
#print axioms k000046_demorgan1
#print axioms k000046_demorgan2
#print axioms k000047_empty_product
#print axioms k000047_empty_factor
#print axioms k000048_product_universal
#print axioms k000049_union_universal
#print axioms k000051_assoc
#print axioms k000053_class_eq
#print axioms k000053_class_inter
#print axioms k000053_projection_surj
#print axioms k000054_classes_partition
#print axioms k000054_partition_equiv
#print axioms k000054_partition_recover
#print axioms k000055_quotient_universal
#print axioms k000056_kernel_equiv
#print axioms k000056_factorization
end Genron.N2
