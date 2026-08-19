import { useEffect, useMemo, useState } from 'react';
import Input from '../../ui/Input';
import Select from '../../ui/Select';
import Button from '../../ui/Button';
import Dialog from '../../ui/Dialog';
import {
  LESS_WEIGHT_TYPES,
  LESS_WEIGHT_TYPE_LABELS,
  STONE_CLARITY_OPTIONS,
  STONE_LAB_OPTIONS,
  STONE_RATE_MODE_OPTIONS,
  STONE_RATE_MODES,
  STONE_SHAPE_OPTIONS,
  createEmptyLessWeightEntry,
} from '../../../constants/purchaseConstants';
import { recalculateLessWeightEntry } from '../../../utils/purchaseCalculations';
import { formatCurrency } from '../../../utils/formatters';
import styles from './LessWeightEntryDialog.module.css';

function ComputedField({ label, value, hint }) {
  return (
    <div className={styles.computed}>
      <span className={styles.computedLabel}>{label}</span>
      <div className={styles.computedValue}>{value}</div>
      {hint ? <span className={styles.hint}>{hint}</span> : null}
    </div>
  );
}

export default function LessWeightEntryDialog({
  isOpen,
  lessType,
  jewelleryGrossWeight = '',
  initialEntry = null,
  onClose,
  onSave,
}) {
  const [form, setForm] = useState(() =>
    createEmptyLessWeightEntry({
      lessType,
      stoneType: lessType === LESS_WEIGHT_TYPES.STONE ? 'Stone' : 'Diamond',
      jewelleryGrossWeight,
    })
  );

  useEffect(() => {
    if (!isOpen) return;
    if (initialEntry) {
      setForm(recalculateLessWeightEntry(initialEntry, jewelleryGrossWeight));
      return;
    }
    setForm(
      recalculateLessWeightEntry(
        createEmptyLessWeightEntry({
          lessType,
          stoneType:
            lessType === LESS_WEIGHT_TYPES.BLACK_BEADS
              ? 'Black Beads'
              : lessType === LESS_WEIGHT_TYPES.STONE
                ? 'Stone'
                : 'Diamond',
          jewelleryGrossWeight,
          lotNumber: `L-${String(Date.now()).slice(-4)}`,
          rateMode:
            lessType === LESS_WEIGHT_TYPES.BLACK_BEADS
              ? STONE_RATE_MODES.PER_PCS
              : STONE_RATE_MODES.PER_CARAT,
        }),
        jewelleryGrossWeight
      )
    );
  }, [isOpen, lessType, jewelleryGrossWeight, initialEntry]);

  const calculated = useMemo(
    () => recalculateLessWeightEntry(form, jewelleryGrossWeight),
    [form, jewelleryGrossWeight]
  );

  const update = (field, value) => {
    setForm((prev) =>
      recalculateLessWeightEntry(
        {
          ...prev,
          [field]: value,
        },
        jewelleryGrossWeight
      )
    );
  };

  const handleSave = () => {
    const next = recalculateLessWeightEntry(form, jewelleryGrossWeight);
    if (next.lessType === LESS_WEIGHT_TYPES.BLACK_BEADS) {
      if (!next.weightGrams || Number(next.weightGrams) <= 0) return;
    } else if (!next.caratWeight || Number(next.caratWeight) < 0) {
      return;
    }
    onSave(next);
  };

  const typeLabel = LESS_WEIGHT_TYPE_LABELS[lessType] || 'Less Weight';
  const isBeads = lessType === LESS_WEIGHT_TYPES.BLACK_BEADS;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={`${typeLabel} / Less Weight Entry`}
      size="xl"
    >
      <div className={styles.form}>
        <div className={styles.editorGrid}>
          {!isBeads && (
            <>
              <Select
                label="Stone Type"
                name="stoneType"
                options={
                  lessType === LESS_WEIGHT_TYPES.STONE
                    ? ['Stone', 'Ruby', 'Emerald', 'Sapphire', 'Other']
                    : ['Diamond']
                }
                value={form.stoneType || ''}
                onChange={(e) => update('stoneType', e.target.value)}
              />
              <Select
                label="Shape / Cut"
                name="shapeCut"
                options={STONE_SHAPE_OPTIONS}
                value={form.shapeCut || ''}
                onChange={(e) => update('shapeCut', e.target.value)}
              />
              <Input
                label="Color"
                name="color"
                value={form.color || ''}
                onChange={(e) => update('color', e.target.value)}
                placeholder="e.g. D-Z"
              />
              <Select
                label="Clarity"
                name="clarity"
                options={STONE_CLARITY_OPTIONS}
                value={form.clarity || ''}
                onChange={(e) => update('clarity', e.target.value)}
              />
              <Input
                label="PCS"
                name="pcs"
                type="number"
                min="1"
                value={form.pcs ?? ''}
                onChange={(e) => update('pcs', e.target.value)}
              />
              <Input
                label="Carat Weight"
                name="caratWeight"
                type="number"
                min="0"
                step="any"
                value={form.caratWeight ?? ''}
                onChange={(e) => update('caratWeight', e.target.value)}
                placeholder="0.00"
                required
              />
              <Input
                label="Sieve / Pointer"
                name="sieveSize"
                value={form.sieveSize || ''}
                onChange={(e) => update('sieveSize', e.target.value)}
                placeholder="e.g. 2 pointer"
              />
              <Select
                label="Rate Mode"
                name="rateMode"
                options={STONE_RATE_MODE_OPTIONS}
                value={form.rateMode || STONE_RATE_MODES.PER_CARAT}
                onChange={(e) => update('rateMode', e.target.value)}
              />
              <Input
                label="Purchase Rate (₹)"
                name="purchaseRate"
                type="number"
                min="0"
                step="any"
                value={form.purchaseRate ?? ''}
                onChange={(e) => update('purchaseRate', e.target.value)}
              />
              <Input
                label="Discount (%)"
                name="discountPercent"
                type="number"
                min="0"
                step="any"
                value={form.discountPercent ?? 0}
                onChange={(e) => update('discountPercent', e.target.value)}
              />
              <ComputedField
                label="Stone Value (₹)"
                value={formatCurrency(calculated.totalStoneValue)}
              />
              <Select
                label="Lab Name"
                name="labName"
                options={STONE_LAB_OPTIONS}
                value={form.labName || 'None'}
                onChange={(e) => update('labName', e.target.value)}
              />
              <Input
                label="Certificate No"
                name="certificateNumber"
                value={form.certificateNumber || ''}
                onChange={(e) => update('certificateNumber', e.target.value)}
                placeholder="Certificate ID"
              />
              <Input
                label="Cut Grade"
                name="cutGrade"
                value={form.cutGrade || ''}
                onChange={(e) => update('cutGrade', e.target.value)}
                placeholder="e.g. Excellent"
              />
            </>
          )}

          {isBeads && (
            <>
              <Input
                label="PCS"
                name="pcs"
                type="number"
                min="1"
                value={form.pcs ?? ''}
                onChange={(e) => update('pcs', e.target.value)}
              />
              <Input
                label="Weight (g)"
                name="weightGrams"
                type="number"
                min="0"
                step="any"
                value={form.weightGrams ?? ''}
                onChange={(e) => update('weightGrams', e.target.value)}
                placeholder="0.000"
                required
              />
              <Input
                label="Purchase Rate (₹)"
                name="purchaseRate"
                type="number"
                min="0"
                step="any"
                value={form.purchaseRate ?? ''}
                onChange={(e) => update('purchaseRate', e.target.value)}
              />
              <ComputedField
                label="Total Value (₹)"
                value={formatCurrency(calculated.totalStoneValue)}
              />
            </>
          )}

          <Input
            label="Gross Weight (g)"
            name="jewelleryGrossWeight"
            type="number"
            min="0"
            step="any"
            value={form.jewelleryGrossWeight ?? jewelleryGrossWeight ?? ''}
            onChange={(e) => update('jewelleryGrossWeight', e.target.value)}
            placeholder="0.000"
          />
          <ComputedField
            label={isBeads ? 'Beads Wt (g)' : 'Stone Wt (g)'}
            value={Number(calculated.stoneWtGrams || 0).toFixed(3)}
            hint={isBeads ? 'Entered weight' : 'Carat × 0.2'}
          />
          <ComputedField
            label="Net Gold (g)"
            value={Number(calculated.netGoldWeight || 0).toFixed(3)}
            hint="Gross − Less"
          />
          <Input
            label="Lot / Parcel No"
            name="lotNumber"
            value={form.lotNumber || ''}
            onChange={(e) => update('lotNumber', e.target.value)}
          />
          <Input
            label="Barcode / RFID"
            name="barcode"
            value={form.barcode || ''}
            onChange={(e) => update('barcode', e.target.value)}
            placeholder="Scan or Auto"
            className={styles.span2}
          />
        </div>

        <div className={styles.actions}>
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" size="sm" onClick={handleSave}>
            Save Entry
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
