import { useRef, useState } from 'react';
import { ChevronDown, ImagePlus, Trash2, X } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import LessWeightEntryDialog from './drawers/LessWeightEntryDialog';
import {
  FINE_9950,
  ITEM_LOCATION_OPTIONS,
  LABOUR_MODES,
  LABOUR_MODE_OPTIONS,
  LESS_WEIGHT_TYPE_LABELS,
  LESS_WEIGHT_TYPE_OPTIONS,
  METAL_TYPE_LABELS,
  METAL_TYPE_OPTIONS,
  METAL_TYPES,
  WASTAGE_MODES,
  getStampOptionsForMetal,
} from '../../constants/purchaseConstants';
import { recalculatePurchaseItem } from '../../utils/purchaseCalculations';
import { formatCurrency } from '../../utils/formatters';
import styles from './PurchaseItemForm.module.css';

function labourInputLabel(mode) {
  if (mode === LABOUR_MODES.PER_GRAM) return 'Labour (₹/g)';
  if (mode === LABOUR_MODES.PERCENT) return 'Labour (%)';
  return 'Labour (₹)';
}

function labourHint(mode) {
  if (mode === LABOUR_MODES.PER_GRAM) return 'Gross wt (g) × ₹/g';
  if (mode === LABOUR_MODES.PERCENT) return '% of metal amount';
  return 'Flat amount per item';
}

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
  const [lessTypeDraft, setLessTypeDraft] = useState('');
  const [lessDialogOpen, setLessDialogOpen] = useState(false);
  const [editingLessId, setEditingLessId] = useState(null);

  const lessEntries = calculated.lessWeightEntries || [];

  const updateField = (field, value) => {
    let next = { ...item, [field]: value };

    if (field === 'metalType') {
      next.stampPurity = '';
      next.isFine9950 = false;
      if (value === METAL_TYPES.SILVER) {
        next.grossWeight = '';
        next.lessWeight = '';
        next.lessWeightEntries = [];
      }
      if (value === METAL_TYPES.GOLD) {
        next.weightKg = '';
      }
      if (value === METAL_TYPES.STONE) {
        next.touch = '';
        next.wastagePercent = '';
        next.wastageGram = '';
        next.weightKg = '';
        next.lessWeightEntries = [];
      }
    }

    onChange(recalculatePurchaseItem(next));
  };

  const openLessWeightDialog = (type) => {
    if (!type) return;
    setLessTypeDraft(type);
    setEditingLessId(null);
    setLessDialogOpen(true);
  };

  const handleLessTypeChange = (event) => {
    const type = event.target.value;
    openLessWeightDialog(type);
  };

  const handleSaveLessEntry = (entry) => {
    const entries = [...(item.lessWeightEntries || [])];
    const idx = entries.findIndex((row) => row.id === entry.id);
    if (idx >= 0) entries[idx] = entry;
    else entries.push(entry);

    onChange(
      recalculatePurchaseItem({
        ...item,
        lessWeightEntries: entries,
      })
    );
    setLessDialogOpen(false);
    setLessTypeDraft('');
    setEditingLessId(null);
  };

  const handleEditLessEntry = (entry) => {
    setLessTypeDraft(entry.lessType);
    setEditingLessId(entry.id);
    setLessDialogOpen(true);
  };

  const handleRemoveLessEntry = (entryId) => {
    onChange(
      recalculatePurchaseItem({
        ...item,
        lessWeightEntries: (item.lessWeightEntries || []).filter((row) => row.id !== entryId),
      })
    );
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

  const imageUploader = (
    <>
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
        title="Add image"
      >
        <ImagePlus size={isEditor ? 16 : 18} />
        {!isEditor && 'Add'}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className={styles.hiddenInput}
        onChange={handleImages}
      />
    </>
  );

  return (
    <div
      className={`${styles.itemCard} ${showBody ? styles.itemCardOpen : ''} ${
        isEditor ? styles.editorCard : ''
      }`}
    >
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
          {!isEditor && (
            <>
              <div className={styles.sectionLabel}>Item Images</div>
              <div className={styles.images}>{imageUploader}</div>
            </>
          )}

          <div className={isEditor ? styles.editorGrid : styles.grid}>
            {isEditor && <div className={styles.imagesCell}>{imageUploader}</div>}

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
              className={isEditor ? styles.span2 : undefined}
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
                <Select
                  label="Less Weight Type"
                  name={`${prefix}.lessWeightType`}
                  options={LESS_WEIGHT_TYPE_OPTIONS}
                  value=""
                  onChange={handleLessTypeChange}
                  placeholder="Select type to add…"
                />
                <ComputedField
                  label="Less Weight (g)"
                  value={Number(calculated.lessWeight || 0).toFixed(3)}
                  hint="Sum of less entries"
                />
                <ComputedField label="Net Weight (g)" value={calculated.netWeight.toFixed(3)} />
                {lessEntries.length > 0 && (
                  <div className={`${styles.lessTableWrap} ${styles.spanFull}`}>
                    <table className={styles.lessTable}>
                      <thead>
                        <tr>
                          <th>Type</th>
                          <th>Details</th>
                          <th>Ct / Wt</th>
                          <th>Less (g)</th>
                          <th>Value</th>
                          <th />
                        </tr>
                      </thead>
                      <tbody>
                        {lessEntries.map((row) => (
                          <tr key={row.id}>
                            <td>{LESS_WEIGHT_TYPE_LABELS[row.lessType] || row.stoneType}</td>
                            <td>
                              {[row.shapeCut, row.color, row.clarity, row.lotNumber]
                                .filter(Boolean)
                                .join(' · ') || '—'}
                            </td>
                            <td>
                              {row.lessType === 'black_beads'
                                ? `${Number(row.weightGrams || 0).toFixed(3)} g`
                                : `${Number(row.caratWeight || 0).toFixed(3)} ct`}
                            </td>
                            <td>{Number(row.weightGrams || row.stoneWtGrams || 0).toFixed(3)}</td>
                            <td>{formatCurrency(row.totalStoneValue)}</td>
                            <td className={styles.lessActions}>
                              <button
                                type="button"
                                onClick={() => handleEditLessEntry(row)}
                                title="Edit"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveLessEntry(row.id)}
                                title="Remove"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <Input
                  label="Touch"
                  name={`${prefix}.touch`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.touch ?? ''}
                  onChange={handleInput('touch')}
                  required
                  error={errors[`${prefix}.touch`]}
                />
                <div className={styles.modeField}>
                  <span className={styles.modeFieldLabel}>Wastage</span>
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
                  hint="Touch + wastage %"
                />
                <label className={styles.tikRow}>
                  <input
                    type="checkbox"
                    checked={Boolean(item.isFine9950)}
                    onChange={(e) => updateField('isFine9950', e.target.checked)}
                  />
                  Tik {FINE_9950.toFixed(2)}
                </label>
                <ComputedField
                  label="Fine Purity"
                  value={calculated.finePurity.toFixed(3)}
                  hint="Touch + wastage"
                />
                <ComputedField
                  label="Fine (g)"
                  value={calculated.fine.toFixed(3)}
                  hint={
                    item.isFine9950
                      ? 'Fine / 0.9950'
                      : 'Net × Fine Purity / 100'
                  }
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
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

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
                  placeholder="kg"
                />
                <Input
                  label="Touch / Purity"
                  name={`${prefix}.touch`}
                  type="number"
                  min="0"
                  step="any"
                  value={item.touch ?? ''}
                  onChange={handleInput('touch')}
                  required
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
                  Tik {FINE_9950.toFixed(2)}
                </label>
                <ComputedField
                  label="Fine Purity"
                  value={calculated.finePurity.toFixed(3)}
                  hint="Touch + wastage"
                />
                <ComputedField
                  label="Fine (kg)"
                  value={calculated.fine.toFixed(3)}
                  hint={
                    item.isFine9950
                      ? 'Fine / 0.9950'
                      : 'Weight(kg) × Fine Purity / 100'
                  }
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
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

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
                  error={errors[`${prefix}.rate`]}
                />
              </>
            )}

            <div className={styles.modeField}>
              <span className={styles.modeFieldLabel}>Labour Mode</span>
              <div className={styles.wastageMode} role="group" aria-label="Labour charge mode">
                {LABOUR_MODE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    title={option.title}
                    className={`${styles.modeBtn} ${
                      (item.labourMode || LABOUR_MODES.PER_ITEM) === option.value
                        ? styles.modeBtnActive
                        : ''
                    }`}
                    onClick={() => updateField('labourMode', option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            <Input
              label={labourInputLabel(item.labourMode || LABOUR_MODES.PER_ITEM)}
              name={`${prefix}.labourCharge`}
              type="number"
              min="0"
              step="any"
              value={item.labourCharge ?? ''}
              onChange={handleInput('labourCharge')}
            />
            <ComputedField
              label="Labour Amount"
              value={`₹ ${(calculated.labourAmount || 0).toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}`}
              hint={labourHint(item.labourMode || LABOUR_MODES.PER_ITEM)}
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
                    : '(Fine × Rate) + Labour + Hallmark + Stone value'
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
            <Select
              label="Item Location"
              name={`${prefix}.itemLocation`}
              options={ITEM_LOCATION_OPTIONS}
              value={item.itemLocation || ''}
              onChange={handleInput('itemLocation')}
              placeholder="Select location"
            />
          </div>
        </div>
      )}

      <LessWeightEntryDialog
        isOpen={lessDialogOpen}
        lessType={lessTypeDraft}
        jewelleryGrossWeight={item.grossWeight || ''}
        initialEntry={
          editingLessId
            ? lessEntries.find((row) => row.id === editingLessId) || null
            : null
        }
        onClose={() => {
          setLessDialogOpen(false);
          setLessTypeDraft('');
          setEditingLessId(null);
        }}
        onSave={handleSaveLessEntry}
      />
    </div>
  );
}
