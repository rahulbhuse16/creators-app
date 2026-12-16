import { Dropdown } from '../shared/Dropdown'
import { time } from './model'

interface Props {
  field: 'start' | 'end'
  value: number
  disabled: (hour: number) => boolean
  onChange: (hour: number) => void
}

export function TimeDropdown({ field, value, disabled, onChange }: Props) {
  return (
    <Dropdown
      label={field + ' time'}
      value={value}
      options={Array.from({ length: 48 }, (_, i) => (i + (field === 'end' ? 1 : 0)) / 2)}
      format={time}
      disabled={disabled}
      onChange={onChange}
      align={field === 'end' ? 'responsive' : 'left'}
      hint="Times already in your hours are greyed out."
    />
  )
}
