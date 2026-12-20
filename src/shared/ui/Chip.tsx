import styles from './Chip.module.css';

export const Chip = ({ children }: { children: string }) => <span className={styles.chip}>{children}</span>;

export const ChipList = ({ items, label }: { items: readonly string[]; label: string }) => (
  <ul className={styles.list} aria-label={label}>
    {items.map((item) => (
      <li key={item}>
        <Chip>{item}</Chip>
      </li>
    ))}
  </ul>
);
