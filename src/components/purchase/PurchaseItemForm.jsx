import { useRef } from 'react';
import { ImagePlus, Trash2, X } from 'lucide-react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import {
  STAMP_PURITY_OPTIONS,
  WASTAGE_MODES,
} from '../../constants/purchaseConstants';
import { recalculatePurchaseItem } from '../../utils/purchaseCalculations';
import styles from './PurchaseItemForm.module.css';

function ComputedField({ label, value, hint, highlight = false }) {
  return (
    <div className={styles.computed}>
      <span className={styles.computedLabel}>{label}</span>
      <div
        className={styles.computedValue}
        style={highlight ? { borderColor: 'var(--color-primary)', background: 'var(--color-primary-soft)' } : undefined}
      >
        {value}
      </div>
      {hint && <span className={styles.computedHint}>{hint}</span>}
    </div>
  );
}

export default function PurchaseItemForm({
  index,
  item,
  onChange,
  onRemove,
  canRemove = true,
  errors = {},
}) {
  const fileInputRef = useRef(null);
  const calculated = recalculatePurchaseItem(item);
  const prefix = `items.${index}`;

  const updateField = (field, value) => {
    onChange(
      recalculatePurchaseItem({
        ...item,
        [field]: value,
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

  return (
    <div className={styles.itemCard}>
      <div className={styles.itemHeader}>
        <div>
          <div className={styles.itemTitle}>Item {index + 1}</div>
          <div className={styles.itemSubtitle}>
            {item.itemName || item.tagNo || 'New purchase item'}
          </div>
        </div>
        {canRemove && (
          <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
            <Trash2 size={16} />
            Remove
          </Button>
        )}
      </div>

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
            label="Stamp / Purity"
            name={`${prefix}.stampPurity`}
            options={STAMP_PURITY_OPTIONS}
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
          />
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
          <ComputedField label="Net Weight (g)" value={calculated.netWeight.toFixed(3)} />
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
            label="Touch + Wastage Total"
            value={calculated.touchWastageTotal.toFixed(3)}
            hint="Touch + wastage %"
          />
          <label className={styles.tikRow}>
            <input
              type="checkbox"
              checked={Boolean(item.isFine9950)}
              onChange={(e) => updateField('isFine9950', e.target.checked)}
            />
            Tik — show 99.50 Fine
          </label>
          <ComputedField
            label="Fine"
            value={calculated.fine.toFixed(3)}
            hint={item.isFine9950 ? 'Locked to 99.50' : 'Net × (Touch + Wastage%) / 100'}
            highlight={item.isFine9950}
          />
          <Input
            label="Rate"
            name={`${prefix}.rate`}
            type="number"
            min="0"
            step="any"
            value={item.rate ?? ''}
            onChange={handleInput('rate')}
            required
            error={errors[`${prefix}.rate`]}
          />
          <Input
            label="Labour Charge"
            name={`${prefix}.labourCharge`}
            type="number"
            min="0"
            step="any"
            value={item.labourCharge ?? ''}
            onChange={handleInput('labourCharge')}
          />
          <Input
            label="Hallmark Charge"
            name={`${prefix}.hallmarkCharge`}
            type="number"
            min="0"
            step="any"
            value={item.hallmarkCharge ?? ''}
            onChange={handleInput('hallmarkCharge')}
          />
          <ComputedField
            label="Total Amount"
            value={`₹ ${calculated.totalAmount.toLocaleString('en-IN', {
              maximumFractionDigits: 2,
            })}`}
            hint="(Fine × Rate) + Labour + Hallmark"
            highlight
          />
          <Input
            label="HUID Number"
            name={`${prefix}.huidNumber`}
            value={item.huidNumber || ''}
            onChange={handleInput('huidNumber')}
            placeholder="6 characters"
            error={errors[`${prefix}.huidNumber`]}
          />
          <Input
            label="Item Location"
            name={`${prefix}.itemLocation`}
            value={item.itemLocation || ''}
            onChange={handleInput('itemLocation')}
            placeholder="Tray / Counter / Safe"
          />
        </div>
      </div>
    </div>
  );
}
