import { useState } from 'react';
import Input from '../../ui/Input';
import Button from '../../ui/Button';
import styles from './DrawerForm.module.css';

export default function NarrationDrawer({ value = '', onSave, onClose }) {
  const [narration, setNarration] = useState(value || '');

  return (
    <div className={styles.form}>
      <Input
        label="Narration"
        multiline
        rows={5}
        value={narration}
        onChange={(e) => setNarration(e.target.value)}
        placeholder="Enter bill narration / remarks"
      />
      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => {
            onSave(narration);
            onClose();
          }}
        >
          Save Narration
        </Button>
      </div>
    </div>
  );
}
