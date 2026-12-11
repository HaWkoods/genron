/- 原論 N-1 数学的言語：試験形式化。
   K-ID と対応する宣言。未コンパイル草稿。 -/
set_option warningAsError true

namespace Genron.N1

-- K-000007 古典的推論（背景原理の一部）
theorem k000007_em (P : Prop) : P ∨ ¬ P := Classical.em P

-- K-000008 否定と含意
theorem k000008_double_neg (P : Prop) : (¬ ¬ P) ↔ P := by
  constructor
  · intro h
    cases k000007_em P with
    | inl hp => exact hp
    | inr hn => exact False.elim (h hn)
  · intro hp hn
    exact hn hp

theorem k000008_contraposition (P Q : Prop) :
    (P → Q) ↔ (¬ Q → ¬ P) := by
  constructor
  · intro h hn hp
    exact hn (h hp)
  · intro h hp
    apply (k000008_double_neg Q).mp
    intro hn
    exact h hn hp

theorem k000008_not_imp (P Q : Prop) :
    (¬ (P → Q)) ↔ (P ∧ ¬ Q) := by
  constructor
  · intro h
    constructor
    · apply (k000008_double_neg P).mp
      intro hn
      exact h (fun hp => False.elim (hn hp))
    · intro hq
      exact h (fun _ => hq)
  · intro h hpq
    exact h.2 (hpq h.1)

-- K-000009 交換律・結合律・冪等律
theorem k000009_and_comm (P Q : Prop) : (P ∧ Q) ↔ (Q ∧ P) :=
  ⟨fun h => ⟨h.2, h.1⟩, fun h => ⟨h.2, h.1⟩⟩

theorem k000009_or_comm (P Q : Prop) : (P ∨ Q) ↔ (Q ∨ P) :=
  ⟨fun h => h.elim Or.inr Or.inl, fun h => h.elim Or.inr Or.inl⟩

theorem k000009_and_assoc (P Q R : Prop) :
    ((P ∧ Q) ∧ R) ↔ (P ∧ (Q ∧ R)) :=
  ⟨fun h => ⟨h.1.1, h.1.2, h.2⟩, fun h => ⟨⟨h.1, h.2.1⟩, h.2.2⟩⟩

theorem k000009_or_assoc (P Q R : Prop) :
    ((P ∨ Q) ∨ R) ↔ (P ∨ (Q ∨ R)) := by
  constructor
  · intro h
    exact h.elim (fun hpq => hpq.elim Or.inl (fun hq => Or.inr (Or.inl hq)))
      (fun hr => Or.inr (Or.inr hr))
  · intro h
    exact h.elim (fun hp => Or.inl (Or.inl hp))
      (fun hqr => hqr.elim (fun hq => Or.inl (Or.inr hq)) Or.inr)

theorem k000009_and_idem (P : Prop) : (P ∧ P) ↔ P :=
  ⟨fun h => h.1, fun h => ⟨h, h⟩⟩

theorem k000009_or_idem (P : Prop) : (P ∨ P) ↔ P :=
  ⟨fun h => h.elim id id, Or.inl⟩

-- K-000011 De Morgan の法則
theorem k000011_not_or (P Q : Prop) :
    (¬ (P ∨ Q)) ↔ (¬ P ∧ ¬ Q) :=
  ⟨fun h => ⟨fun hp => h (Or.inl hp), fun hq => h (Or.inr hq)⟩,
    fun h hpq => hpq.elim h.1 h.2⟩

theorem k000011_not_and (P Q : Prop) :
    (¬ (P ∧ Q)) ↔ (¬ P ∨ ¬ Q) := by
  constructor
  · intro h
    cases k000007_em P with
    | inl hp => exact Or.inr (fun hq => h ⟨hp, hq⟩)
    | inr hn => exact Or.inl hn
  · intro h hpq
    exact h.elim (fun hn => hn hpq.1) (fun hn => hn hpq.2)

-- K-000012 含意の合成
theorem k000012_imp_comp (P Q R : Prop) (h : P → Q) (g : Q → R) :
    P → R := fun hp => g (h hp)

theorem k000012_iff_comp (P Q R : Prop) (h : P ↔ Q) (g : Q ↔ R) :
    P ↔ R :=
  ⟨k000012_imp_comp P Q R h.mp g.mp,
   k000012_imp_comp R Q P g.mpr h.mpr⟩

#print axioms k000007_em
#print axioms k000008_double_neg
#print axioms k000008_contraposition
#print axioms k000008_not_imp
#print axioms k000009_and_comm
#print axioms k000009_or_comm
#print axioms k000009_and_assoc
#print axioms k000009_or_assoc
#print axioms k000009_and_idem
#print axioms k000009_or_idem
#print axioms k000011_not_or
#print axioms k000011_not_and
#print axioms k000012_imp_comp
#print axioms k000012_iff_comp


-- K-000001–005: Prop, connectives, equality and quantifier syntax;
-- bounded quantifiers are predicate restrictions (or subtype quantifiers).
universe u v

def Unique {α : Type u} (p : α → Prop) : Prop :=
  ∃ x, p x ∧ ∀ y, p y → y = x

theorem k000004_empty_all {α : Type u} (p : α → Prop) :
    ∀ x : α, False → p x := fun _ h => False.elim h
theorem k000004_empty_exists {α : Type u} (p : α → Prop) :
    ¬ ∃ x : α, False ∧ p x := fun ⟨_, h, _⟩ => h
theorem k000006_unique {α : Type u} (p : α → Prop) :
    Unique p ↔ (∃ x, p x ∧ ∀ y, p y → y = x) := Iff.rfl

theorem k000007_noncontradiction (P : Prop) : ¬ (P ∧ ¬ P) :=
  fun h => h.2 h.1
theorem k000007_explosion (P : Prop) (h : False) : P := False.elim h
theorem k000007_neg_intro (P : Prop) (h : P → False) : ¬ P := h

theorem k000010_and_or (P Q R : Prop) :
    (P ∧ (Q ∨ R)) ↔ ((P ∧ Q) ∨ (P ∧ R)) := by
  constructor
  · intro h
    exact h.2.elim (fun hq => Or.inl ⟨h.1,hq⟩) (fun hr => Or.inr ⟨h.1,hr⟩)
  · intro h
    exact h.elim (fun hpq => ⟨hpq.1,Or.inl hpq.2⟩) (fun hpr => ⟨hpr.1,Or.inr hpr.2⟩)
theorem k000010_or_and (P Q R : Prop) :
    (P ∨ (Q ∧ R)) ↔ ((P ∨ Q) ∧ (P ∨ R)) := by
  constructor
  · intro h
    exact h.elim (fun hp => ⟨Or.inl hp,Or.inl hp⟩) (fun hqr => ⟨Or.inr hqr.1,Or.inr hqr.2⟩)
  · intro h
    cases k000007_em P with
    | inl hp => exact Or.inl hp
    | inr hn =>
      exact Or.inr ⟨h.1.elim (fun hp => False.elim (hn hp)) id,
        h.2.elim (fun hp => False.elim (hn hp)) id⟩
theorem k000010_absorb_and (P Q : Prop) : (P ∧ (P ∨ Q)) ↔ P :=
  ⟨fun h => h.1, fun h => ⟨h,Or.inl h⟩⟩
theorem k000010_absorb_or (P Q : Prop) : (P ∨ (P ∧ Q)) ↔ P :=
  ⟨fun h => h.elim id And.left, Or.inl⟩

theorem k000013_not_exists {α : Type u} (p : α → Prop) :
    (¬ ∃ x, p x) ↔ (∀ x, ¬ p x) :=
  ⟨fun h x hx => h ⟨x,hx⟩, fun h ⟨x,hx⟩ => h x hx⟩
theorem k000013_not_forall {α : Type u} (p : α → Prop) :
    (¬ ∀ x, p x) ↔ (∃ x, ¬ p x) := by
  constructor
  · intro h
    apply (k000008_double_neg _).mp
    intro hn
    apply h
    intro x
    exact (k000008_double_neg _).mp (fun hx => hn ⟨x,hx⟩)
  · intro ⟨x,hx⟩ h
    exact hx (h x)
theorem k000014_forall_swap {α : Type u} {β : Type v} (p : α → β → Prop) :
    (∀ x y, p x y) ↔ (∀ y x, p x y) :=
  ⟨fun h y x => h x y, fun h x y => h y x⟩
theorem k000014_exists_swap {α : Type u} {β : Type v} (p : α → β → Prop) :
    (∃ x y, p x y) ↔ (∃ y x, p x y) :=
  ⟨fun ⟨x,y,h⟩ => ⟨y,x,h⟩, fun ⟨y,x,h⟩ => ⟨x,y,h⟩⟩
theorem k000015_forall_and {α : Type u} (p q : α → Prop) :
    (∀ x, p x ∧ q x) ↔ ((∀ x, p x) ∧ (∀ x, q x)) :=
  ⟨fun h => ⟨fun x => (h x).1, fun x => (h x).2⟩, fun h x => ⟨h.1 x,h.2 x⟩⟩
theorem k000015_exists_or {α : Type u} (p q : α → Prop) :
    (∃ x, p x ∨ q x) ↔ ((∃ x, p x) ∨ (∃ x, q x)) :=
  ⟨fun ⟨x,h⟩ => h.elim (fun hp => Or.inl ⟨x,hp⟩) (fun hq => Or.inr ⟨x,hq⟩),
   fun h => h.elim (fun ⟨x,hp⟩ => ⟨x,Or.inl hp⟩) (fun ⟨x,hq⟩ => ⟨x,Or.inr hq⟩)⟩

theorem k000016_swap_imp {α : Type u} {β : Type v} (p : α → β → Prop) :
    (∃ y, ∀ x, p x y) → ∀ x, ∃ y, p x y :=
  fun ⟨y,h⟩ x => ⟨y,h x⟩
theorem k000016_swap_counterexample :
    (∀ x : Bool, ∃ y : Bool, x = y) ∧ ¬ (∃ y : Bool, ∀ x : Bool, x = y) := by
  constructor
  · intro x
    exact ⟨x,rfl⟩
  · intro ⟨y,h⟩
    cases y
    · exact Bool.noConfusion (h true)
    · exact Bool.noConfusion (h false)
theorem k000016_forall_or_counterexample :
    (∀ x : Bool, x = false ∨ x = true) ∧
      ¬ ((∀ x : Bool, x = false) ∨ (∀ x : Bool, x = true)) := by
  constructor
  · intro x
    cases x
    · exact Or.inl rfl
    · exact Or.inr rfl
  · intro h
    exact h.elim (fun hf => Bool.noConfusion (hf true)) (fun ht => Bool.noConfusion (ht false))
theorem k000016_exists_and_counterexample :
    ((∃ x : Bool, x = false) ∧ (∃ x : Bool, x = true)) ∧
      ¬ (∃ x : Bool, x = false ∧ x = true) := by
  refine ⟨⟨⟨false,rfl⟩,⟨true,rfl⟩⟩,?_⟩
  intro ⟨x,hf,ht⟩
  exact Bool.noConfusion (hf.symm.trans ht)
-- K-000017: proof conventions are represented by Lean proof rules, not a proposition.

#print axioms k000004_empty_all
#print axioms k000004_empty_exists
#print axioms k000006_unique
#print axioms k000007_noncontradiction
#print axioms k000007_explosion
#print axioms k000007_neg_intro
#print axioms k000010_and_or
#print axioms k000010_or_and
#print axioms k000010_absorb_and
#print axioms k000010_absorb_or
#print axioms k000013_not_exists
#print axioms k000013_not_forall
#print axioms k000014_forall_swap
#print axioms k000014_exists_swap
#print axioms k000015_forall_and
#print axioms k000015_exists_or
#print axioms k000016_swap_imp
#print axioms k000016_swap_counterexample
#print axioms k000016_forall_or_counterexample
#print axioms k000016_exists_and_counterexample

end Genron.N1
