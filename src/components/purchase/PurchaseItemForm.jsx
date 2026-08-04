import { useRef } from 'react';
import { ChevronDown, ImagePlus, Trash2, X } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import {
  FINE_9950,
  METAL_TYPE_LABELS,
  METAL_TYPE_OPTIONS,
  METAL_TYPES,
  WASTAGE_MODES,
  getStampOptionsForMetal,
} from '../../constants/purchaseConstants';
import { recalculatePurchaseItem } from '../../utils/purchaseCalculations';
import styles from './PurchaseItemForm.module.css';

function ComputedField({ label, value, hint, highlight = false }) {
  return (
    <div className={styles.computed}>
      <span className={styles.computedLabel}>{label}</span>
      <div
        className={styles.computedValue}
        style={
          highlight
            ? {
                borderColor: 'var(--color-primary)',
                background: 'var(--color-primary-soft)',
              }
            : undefined
        }
      >
        {value}
      </div>
      {hint && <span className={styles.computedHint}>{hint}</span>}
    </div>
  );
}

export default function PurchaseItemForm({
  index = 0,
  item,
  expanded = true,
  onToggle,
  onChange,
  onRemove,
  canRemove = true,
  errors = {},
  variant = 'accordion',
}) {
  const fileInputRef = useRef(null);
  const calculated = recalculatePurchaseItem(item);
  const prefix = `items.${index}`;
  const metal = item.metalType || METAL_TYPES.GOLD;
  const stampOptions = getStampOptionsForMetal(metal);
  const isEditor = variant === 'editor';
  const showBody = isEditor || expanded;

  const updateField = (field, value) => {
    let next = { ...item, [field]: value };

    if (field === 'metalType') {
      next.stampPurity = '';
      next.isFine9950 = false;
      if (value === METAL_TYPES.SILVER) {
        next.grossWeight = '';
        next.lessWeight = '';
      }
      if (value === METAL_TYPES.GOLD) {
        next.weightKg = '';
      }
      if (value === METAL_TYPES.STONE) {
        next.touch = '';
        next.wastagePercent = '';
        next.wastageGram = '';
        next.weightKg = '';
      }
    }

    if (field === 'isFine9950' && value) {
      next.touch = FINE_9950;
    }

    onChange(recalculatePurchaseItem(next));
  };

  const handleInput = (field) => (event) => {
    updateField(field, event.target.value);
  };

  const handleImages = (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const readers = files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () =>
            resolve({
              id: `${Date.now()}-${file.name}`,
              name: file.name,
              url: reader.result,
            });
          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers).then((newImages) => {
      updateField('images', [...(item.images || []), ...newImages].slice(0, 6));
    });

    event.target.value = '';
  };

  const removeImage = (imageId) => {
    updateField(
      'images',
      (item.images || []).filter((image) => image.id !== imageId)
    );
  };

  const summaryBits = [
    METAL_TYPE_LABELS[metal] || 'Gold',
    item.stampPurity || null,
    metal === METAL_TYPES.SILVER
      ? item.weightKg
        ? `${item.weightKg} kg`
        : null
      : item.grossWeight
        ? `${item.grossWeight} g`
        : null,
    calculated.totalAmount
      ? `₹ ${calculated.totalAmount.toLocaleString('en-IN')}`
      : null,
  ].filter(Boolean);

  return (
    <div className={`${styles.itemCard} ${showBody ? styles.itemCardOpen : ''}`}>
      {!isEditor && (
        <div className={styles.itemHeader}>
          <button
            type="button"
            className={styles.itemToggle}
            onClick={onToggle}
            aria-expanded={expanded}
          >
            <ChevronDown
              size={18}
              className={`${styles.chevron} ${expanded ? styles.chevronOpen : ''}`}
            />
            <div className={styles.itemHeading}>
              <div className={styles.itemTitle}>
                Item {index + 1}
                {item.itemName ? ` · ${item.itemName}` : ''}
              </div>
              <div className={styles.itemSubtitle}>
                {summaryBits.join(' · ') || 'New purchase item'}
              </div>
            </div>
          </button>
          {canRemove && (
            <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
              <Trash2 size={16} />
              Remove
            </Button>
          )}
        </div>
      )}

      {showBody && (
        <div className={styles.itemBody}>
          <div className={styles.sectionLabel}>Item Images</div>
          <div className={styles.images}>
            {(item.images || []).map((image) => (
              <div key={image.id} className={styles.imageThumb}>
                <img src={image.url} alt={image.name || 'Item'} />
                <button
                  type="button"
                  className={styles.removeImage}
                  onClick={() => removeImage(image.id)}
                  aria-label="Remove image"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              className={styles.uploadBtn}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={18} />
              Add
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className={styles.hiddenInput}
              onChange={handleImages}
            />
          </div>

          <div className={styles.grid}>
            <Input
              label="Tag No"
              name={`${prefix}.tagNo`}
              value={item.tagNo || ''}
              onChange={handleInput('tagNo')}
              required
              error={errors[`${prefix}.tagNo`]}
            />
            <Input
              label="Item Name"
              name={`${prefix}.itemName`}
              value={item.itemName || ''}
              onChange={handleInput('itemName')}
              required
              error={errors[`${prefix}.itemName`]}
            />
            <Select
              label="Metal Type"
              name={`${prefix}.metalType`}
              options={METAL_TYPE_OPTIONS}
              value={metal}
              onChange={handleInput('metalType')}
              required
              error={errors[`${prefix}.metalType`]}
            />
            <Select
              label="Stamp / Purity"
              name={`${prefix}.stampPurity`}
              options={stampOptions}
              value={item.stampPurity || ''}
              onChange={handleInput('stampPurity')}
              required
              error={errors[`${prefix}.stampPurity`]}
            />
            <Input
              label="Pic / Nos"
              name={`${prefix}.pcs`}
              type="number"
              min="1"
              value={item.pcs ?? ''}
              onChange={handleInput('pcs')}
              error={errors[`${prefix}.pcs`]}
            />

            {/* -------- GOLD -------- */}
            {metal === METAL_TYPES.GOLD && (
              <>
                <Input
                  label="Gross Weight (g)"
                  name={`${prefix}.grossWeight`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.grossWeight ?? ''}
                  onChange={handleInput('grossWeight')}
                  required
                  error={errors[`${prefix}.grossWeight`]}
                />
                <Input
                  label="Less Weight (g)"
                  name={`${prefix}.lessWeight`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.lessWeight ?? ''}
                  onChange={handleInput('lessWeight')}
                  error={errors[`${prefix}.lessWeight`]}
                />
                <ComputedField
                  label="Net Weight (g)"
                  value={calculated.netWeight.toFixed(3)}
                />
                <Input
                  label="Touch"
                  name={`${prefix}.touch`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.isFine9950 ? FINE_9950 : item.touch ?? ''}
                  onChange={handleInput('touch')}
                  required={!item.isFine9950}
                  disabled={Boolean(item.isFine9950)}
                  error={errors[`${prefix}.touch`]}
                />
                <div className={styles.wastageMode} role="group" aria-label="Wastage mode">
                  <button
                    type="button"
                    className={`${styles.modeBtn} ${
                      item.wastageMode === WASTAGE_MODES.PERCENT ? styles.modeBtnActive : ''
                    }`}
                    onClick={() => updateField('wastageMode', WASTAGE_MODES.PERCENT)}
                  >
                    %
                  </button>
                  <button
                    type="button"
                    className={`${styles.modeBtn} ${
                      item.wastageMode === WASTAGE_MODES.GRAM ? styles.modeBtnActive : ''
                    }`}
                    onClick={() => updateField('wastageMode', WASTAGE_MODES.GRAM)}
                  >
                    g
                  </button>
                </div>
                {item.wastageMode === WASTAGE_MODES.GRAM ? (
                  <Input
                    label="Wastage (g)"
                    name={`${prefix}.wastageGram`}
                    type="number"
                    min="0"
                    step="any"
                    value={item.wastageGram ?? ''}
                    onChange={handleInput('wastageGram')}
                  />
                ) : (
                  <Input
                    label="Wastage (%)"
                    name={`${prefix}.wastagePercent`}
                    type="number"
                    min="0"
                    step="any"
                    value={item.wastagePercent ?? ''}
                    onChange={handleInput('wastagePercent')}
                  />
                )}
                <ComputedField
                  label="Touch + Wastage"
                  value={calculated.touchWastageTotal.toFixed(3)}
                  hint={
                    item.isFine9950
                      ? `Tik ${FINE_9950.toFixed(2)} + wastage %`
                      : 'Touch + wastage %'
                  }
                />
                <label className={styles.tikRow}>
                  <input
                    type="checkbox"
                    checked={Boolean(item.isFine9950)}
                    onChange={(e) => updateField('isFine9950', e.target.checked)}
                  />
                  Tik — use {FINE_9950.toFixed(2)} purity
                </label>
                <ComputedField
                  label="Fine Purity"
                  value={calculated.finePurity.toFixed(3)}
                  hint={
                    item.isFine9950
                      ? `${FINE_9950.toFixed(2)} + wastage = calculated purity`
                      : 'Touch + wastage'
                  }
                  highlight={item.isFine9950}
                />
                <ComputedField
                  label="Fine (g)"
                  value={calculated.fine.toFixed(3)}
                  hint="Net × Fine Purity / 100"
                  highlight
                />
                <Input
                  label="Rate (per g fine)"
                  name={`${prefix}.rate`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.rate ?? ''}
                  onChange={handleInput('rate')}
                  required
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

            {/* -------- SILVER (kg) -------- */}
            {metal === METAL_TYPES.SILVER && (
              <>
                <Input
                  label="Weight (kg)"
                  name={`${prefix}.weightKg`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.weightKg ?? ''}
                  onChange={handleInput('weightKg')}
                  required
                  error={errors[`${prefix}.weightKg`]}
                  placeholder="Define silver weight in kg"
                />
                <Input
                  label="Touch / Purity"
                  name={`${prefix}.touch`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.isFine9950 ? FINE_9950 : item.touch ?? ''}
                  onChange={handleInput('touch')}
                  required={!item.isFine9950}
                  disabled={Boolean(item.isFine9950)}
                  error={errors[`${prefix}.touch`]}
                />
                <Input
                  label="Wastage (%)"
                  name={`${prefix}.wastagePercent`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.wastagePercent ?? ''}
                  onChange={handleInput('wastagePercent')}
                />
                <label className={styles.tikRow}>
                  <input
                    type="checkbox"
                    checked={Boolean(item.isFine9950)}
                    onChange={(e) => updateField('isFine9950', e.target.checked)}
                  />
                  Tik — use {FINE_9950.toFixed(2)} purity
                </label>
                <ComputedField
                  label="Fine Purity"
                  value={calculated.finePurity.toFixed(3)}
                  hint={
                    item.isFine9950
                      ? `${FINE_9950.toFixed(2)} + wastage = calculated purity`
                      : 'Touch + wastage'
                  }
                  highlight={item.isFine9950}
                />
                <ComputedField
                  label="Fine (kg)"
                  value={calculated.fine.toFixed(3)}
                  hint="Weight(kg) × Fine Purity / 100"
                  highlight
                />
                <Input
                  label="Rate (per kg)"
                  name={`${prefix}.rate`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.rate ?? ''}
                  onChange={handleInput('rate')}
                  required
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

            {/* -------- STONE / DIAMOND -------- */}
            {metal === METAL_TYPES.STONE && (
              <>
                <Input
                  label="Carat / Weight"
                  name={`${prefix}.grossWeight`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.grossWeight ?? ''}
                  onChange={handleInput('grossWeight')}
                />
                <Input
                  label="Rate (per pc / carat)"
                  name={`${prefix}.rate`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.rate ?? ''}
                  onChange={handleInput('rate')}
                  required
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

            <Input
              label="Labour Charge"
              name={`${prefix}.labourCharge`}
              type="number"
              min="0"
              step="any"
              value={item.labourCharge ?? ''}
              onChange={handleInput('labourCharge')}
            />
            {metal !== METAL_TYPES.STONE && (
              <Input
                label="Hallmark Charge"
                name={`${prefix}.hallmarkCharge`}
                type="number"
                min="0"
                step="any"
                value={item.hallmarkCharge ?? ''}
                onChange={handleInput('hallmarkCharge')}
              />
            )}
            <ComputedField
              label="Total Amount"
              value={`₹ ${calculated.totalAmount.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}`}
              hint={
                metal === METAL_TYPES.SILVER
                  ? '(Weight kg × Rate) + Labour + Hallmark'
                  : metal === METAL_TYPES.STONE
                    ? '(Pcs × Rate) + Labour'
                    : '(Fine × Rate) + Labour + Hallmark'
              }
              highlight
            />
            {metal === METAL_TYPES.GOLD && (
              <Input
                label="HUID Number"
                name={`${prefix}.huidNumber`}
                value={item.huidNumber || ''}
                onChange={handleInput('huidNumber')}
                placeholder="6 characters"
                error={errors[`${prefix}.huidNumber`]}
              />
            )}
            <Input
              label="Item Location"
              name={`${prefix}.itemLocation`}
              value={item.itemLocation || ''}
              onChange={handleInput('itemLocation')}
              placeholder="Tray / Counter / Safe"
            />
          </div>
        </div>
      )}
    </div>
  );
}
