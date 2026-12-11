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

end Genron.N1
