import { Fragment, useRef, useState, type ReactNode } from 'react'
import { AddChip } from '@/components/ui/AddChip/AddChip'
import { Avatar } from '@/components/ui/Avatar/Avatar'
import { avatarSizes } from '@/components/ui/Avatar/Avatar.variants'
import { Button } from '@/components/ui/Button/Button'
import { buttonSizes, buttonVariants } from '@/components/ui/Button/Button.variants'
import { Card } from '@/components/ui/Card/Card'
import { cardEdges, cardPaddings, cardTones } from '@/components/ui/Card/Card.variants'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { checkboxEdges } from '@/components/ui/Checkbox/Checkbox.variants'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { chipGroupLayouts, chipGroupLegends } from '@/components/ui/ChipGroup/ChipGroup.variants'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { ControlRow } from '@/components/ui/ControlRow/ControlRow'
import { CopyField } from '@/components/ui/CopyField/CopyField'
import { NoticeDot } from '@/components/ui/NoticeDot/NoticeDot'
import { noticeDotPlacements, noticeDotSizes } from '@/components/ui/NoticeDot/NoticeDot.variants'
import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { DateField } from '@/components/ui/DateField/DateField'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { DoneSticker } from '@/components/ui/DoneSticker/DoneSticker'
import { doneStickerEntrances } from '@/components/ui/DoneSticker/DoneSticker.variants'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { emphasisTones } from '@/components/ui/Emphasis/Emphasis.variants'
import { FieldNote } from '@/components/ui/FieldNote/FieldNote'
import { fieldNoteKinds } from '@/components/ui/FieldNote/FieldNote.variants'
import { FileChoice } from '@/components/ui/FileChoice/FileChoice'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { MoveButtons } from '@/components/ui/MoveButtons/MoveButtons'
import { linkCardVariants } from '@/components/ui/LinkCard/LinkCard.variants'
import { Icon } from '@/components/ui/Icon/Icon'
import {
  duotoneIconNames,
  iconTones,
  iconLabels,
  iconNames,
  iconSizes,
  type DuotoneIconName,
  type IconName,
} from '@/components/ui/Icon/Icon.variants'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { listRowDensities } from '@/components/ui/ListRow/ListRow.variants'
import { LoadMore } from '@/components/ui/LoadMore/LoadMore'
import { listGroupFolds } from '@/components/ui/ListGroup/ListGroup.variants'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Companion } from '@/components/blocks/Companion/Companion'
import { companionAnimals, companionPoses } from '@/components/blocks/Companion/Companion.variants'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { moneyPrecisions } from '@/components/blocks/MoneyAmount/MoneyAmount.variants'
import { MonthBar } from '@/components/ui/MonthBar/MonthBar'
import { Page } from '@/components/ui/Page/Page'
import { pageAligns, pageWidths } from '@/components/ui/Page/Page.variants'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { HeaderActions } from '@/components/shared/headerActions'
import {
  leadingAligns,
  leadingPositions,
  noteSizes,
  titleSizes,
} from '@/components/ui/PageHeader/PageHeader.variants'
import { PasswordField } from '@/components/ui/PasswordField/PasswordField'
import { PriorityMark } from '@/components/ui/PriorityMark/PriorityMark'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { quickAddVariants } from '@/components/ui/QuickAdd/QuickAdd.variants'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { RowText } from '@/components/ui/RowText/RowText'
import { rowTextOverflows, rowTextReaches } from '@/components/ui/RowText/RowText.variants'
import { priorities, type Priority } from '@/components/ui/PriorityMark/PriorityMark.variants'
import { Section } from '@/components/ui/Section/Section'
import {
  sectionAligns,
  sectionHeads,
  sectionSpacings,
} from '@/components/ui/Section/Section.variants'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { Sheet, type SheetHandle } from '@/components/ui/Sheet/Sheet'
import { SheetActions } from '@/components/ui/SheetActions/SheetActions'
import { SegmentBar } from '@/components/ui/SegmentBar/SegmentBar'
import { segmentBarCelebrations } from '@/components/ui/SegmentBar/SegmentBar.variants'
import { StatusMark } from '@/components/ui/StatusMark/StatusMark'
import { statusMarkSizes } from '@/components/ui/StatusMark/StatusMark.variants'
import { StepBar } from '@/components/ui/StepBar/StepBar'
import { stepBarLabels } from '@/components/ui/StepBar/StepBar.variants'
import { Switch } from '@/components/ui/Switch/Switch'
import { TextField } from '@/components/ui/TextField/TextField'
import {
  textFieldHeights,
  textFieldLabelDisplays,
  textFieldTypes,
  textFieldWidths,
} from '@/components/ui/TextField/TextField.variants'
import { ThemeSwitch } from '@/components/ui/ThemeSwitch/ThemeSwitch'
import { themeSwitchVariants } from '@/components/ui/ThemeSwitch/ThemeSwitch.variants'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'
import { TimeField } from '@/components/ui/TimeField/TimeField'
import {
  tileChoiceLooks,
  tileChoiceOptionLabels,
} from '@/components/ui/TileChoice/TileChoice.variants'
import { Toast } from '@/components/ui/Toast/Toast'
import { TodoRow } from '@/components/blocks/TodoRow/TodoRow'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { month, shiftMonth } from '@/lib/calendarDay'
import { cents } from '@/lib/money'
import { monthBarLabel } from '@/lib/recurring/labels'
import { themes } from '@/styles/themes'
import { legendDisplays } from '@/styles/legends'
import { paletteTones, statusTones, type PaletteTone, type StatusTone } from '@/styles/tones'
import rows from '@/styles/rows.module.css'
import styles from './ComponentsPage.module.css'

const noop = () => {}

export function ComponentsPage() {
  return (
    <div className={styles.page}>
      <PageHeader title="Komponenten" note="src/components/ui" />
      <AddChipDemo />
      <AvatarDemo />
      <ButtonDemo />
      <CardDemo />
      <CheckboxDemo />
      <ChipGroupDemo />
      <CompanionDemo />
      <ConfirmDialogDemo />
      <ControlRowDemo />
      <CopyFieldDemo />
      <DateChoiceDemo />
      <DateFieldDemo />
      <DetailFooterDemo />
      <DoneStickerDemo />
      <EmphasisDemo />
      <FieldNoteDemo />
      <FileChoiceDemo />
      <IconDemo />
      <IconChoiceDemo />
      <IconTileDemo />
      <InlineTextFieldDemo />
      <KeyFiguresDemo />
      <LinkCardDemo />
      <ListGroupDemo />
      <ListRowDemo />
      <LoadMoreDemo />
      <MissingNoticeDemo />
      <MoveButtonsDemo />
      <MoneyAmountDemo />
      <NoticeDotDemo />
      <MonthBarDemo />
      <PageDemo />
      <PageHeaderDemo />
      <PasswordFieldDemo />
      <PriorityMarkDemo />
      <QuickAddDemo />
      <RollingNumberDemo />
      <RowTextDemo />
      <SectionDemo />
      <SegmentBarDemo />
      <SegmentedControlDemo />
      <SheetDemo />
      <SheetActionsDemo />
      <StatusMarkDemo />
      <StepBarDemo />
      <SwitchDemo />
      <TextFieldDemo />
      <ThemeSwitchDemo />
      <TileChoiceDemo />
      <TimeFieldDemo />
      <ToastDemo />
      <TodoRowDemo />
      <ToneChoiceDemo />
    </div>
  )
}

type GallerySectionProps = {
  name: string
  children: ReactNode
}

function GallerySection({ name, children }: GallerySectionProps) {
  return (
    <section className={styles.component} id={name}>
      <h2>{name}</h2>
      {/* Without this every PageHeader demo shows the layout's theme switch */}
      <HeaderActions value={null}>{children}</HeaderActions>
    </section>
  )
}

function AddChipDemo() {
  const [texts, setTexts] = useState(['Papierkram'])

  return (
    <GallerySection name="AddChip">
      <ChipGroup
        label="Kategorie"
        options={texts.map((text) => ({ value: text, label: text }))}
        value={null}
        onChange={noop}
        add={
          <AddChip
            label="Neu"
            fieldLabel="Neue Kategorie"
            maxLength={50}
            onAdd={(text) => setTexts(texts.includes(text) ? texts : [...texts, text])}
          />
        }
        last={{ value: 'last', label: 'last' }}
      />
    </GallerySection>
  )
}

function AvatarDemo() {
  return (
    <GallerySection name="Avatar">
      {avatarSizes.map((size) => (
        <div key={size} className={styles.row}>
          {paletteTones.map((tone) => (
            <Avatar
              key={tone}
              variant="person"
              initials={tone.charAt(0).toUpperCase()}
              tone={tone}
              label={tone}
              size={size}
            />
          ))}
          <Avatar variant="empty" label="Alle" size={size} />
        </div>
      ))}
    </GallerySection>
  )
}

function ButtonDemo() {
  const [pressed, setPressed] = useState(true)

  return (
    <GallerySection name="Button">
      {buttonSizes.map((size) => (
        <div key={size} className={size === 'tile' || size === 'wide' ? styles.tiles : styles.row}>
          {buttonVariants.map((variant) =>
            size === 'icon' || size === 'main' ? (
              <Button key={variant} variant={variant} size={size} aria-label={variant}>
                {size === 'icon' ? <Icon name="moon" /> : <Icon name="plus" size="l" />}
              </Button>
            ) : size === 'tile' ? (
              <Button key={variant} variant={variant} size={size}>
                <Icon name="basket" size="l" />
                {variant}
              </Button>
            ) : size === 'wide' ? (
              <Button key={variant} variant={variant} size={size}>
                <Icon name="moon" />
                {variant} {size}
              </Button>
            ) : (
              <Button key={variant} variant={variant} size={size}>
                {variant} {size}
              </Button>
            ),
          )}
        </div>
      ))}
      <div className={styles.row}>
        {buttonVariants.map((variant) => (
          <Button key={variant} variant={variant} disabled>
            {variant} disabled
          </Button>
        ))}
      </div>
      <div className={styles.row}>
        {buttonVariants.map((variant) => (
          <Button key={variant} variant={variant} to="#Button">
            {variant} als Link
          </Button>
        ))}
      </div>
      <div className={styles.row}>
        <Button aria-pressed={pressed} onClick={() => setPressed(!pressed)}>
          Umschalten
        </Button>
        <span className={styles.caption}>mit aria-pressed</span>
      </div>
    </GallerySection>
  )
}

function CardDemo() {
  return (
    <GallerySection name="Card">
      {cardPaddings.map((padding) => (
        <Card key={padding} padding={padding}>
          <p className={styles.caption}>padding {padding}</p>
        </Card>
      ))}
      {cardTones.map((tone) => (
        <Card key={tone} tone={tone}>
          <p className={styles.caption}>tone {tone}</p>
        </Card>
      ))}
      {cardEdges.map((edge) => (
        <Card key={edge} edge={edge}>
          <p className={styles.caption}>edge {edge}</p>
        </Card>
      ))}
    </GallerySection>
  )
}

function CheckboxDemo() {
  const [checked, setChecked] = useState(false)

  return (
    <GallerySection name="Checkbox">
      <div className={styles.row}>
        <Checkbox checked={false} onChange={noop} label="Beispiel offen" />
        <span className={styles.caption}>offen</span>
        <Checkbox checked onChange={noop} label="Beispiel erledigt" />
        <span className={styles.caption}>erledigt</span>
        <Checkbox checked={checked} onChange={setChecked} label="Zum Ausprobieren" />
        <span className={styles.caption}>zum Ausprobieren</span>
      </div>
      {checkboxEdges.map((edge) => (
        <div key={edge} className={styles.row}>
          <Checkbox checked={false} onChange={noop} label={`Beispiel ${edge}`} edge={edge} />
          <span className={styles.caption}>edge {edge}</span>
        </div>
      ))}
    </GallerySection>
  )
}

const quickPicks = ['Heute', 'Morgen', 'Nächste Woche'].map((label) => ({ value: label, label }))

const shopChips = [
  { value: 'bauhaus', label: 'Bauhaus', count: 3 },
  { value: 'hornbach', label: 'Hornbach', count: 2 },
  { value: 'amazon', label: 'amazon.de', count: 2 },
  { value: 'gartencenter', label: 'Gartencenter', count: 1 },
  { value: 'linde', label: 'Holzhof Linde', count: 1 },
]

const iconChips = [
  { value: 'Wohnzimmer', label: 'Wohnzimmer', leading: <Icon name="couch" size="s" /> },
  { value: 'Küche', label: 'Küche', leading: <Icon name="cooking-pot" size="s" /> },
  { value: 'Bad', label: 'Bad', leading: <Icon name="bathtub" size="s" /> },
  { value: 'Garten', label: 'Garten', leading: <Icon name="plant" size="s" /> },
]

const duotoneChips = [
  {
    value: 'roof',
    label: 'Dachsanierung',
    leading: <Icon name="house" weight="duotone" tone="planned" size="s" />,
  },
  {
    value: 'hall',
    label: 'Flur streichen',
    leading: <Icon name="paint-roller" weight="duotone" tone="active" size="s" />,
  },
  {
    value: 'wallbox',
    label: 'Wallbox',
    leading: <Icon name="charging-station" weight="duotone" tone="idle" size="s" />,
  },
]

const twoChips = [
  { value: 'one', label: 'Eins' },
  { value: 'two', label: 'Zwei' },
]

const avatarChips = [
  {
    value: 'alex',
    label: 'Alex',
    leading: <Avatar variant="person" initials="A" tone="sky" label="Alex" size="small" />,
  },
  { value: 'all', label: 'Alle', leading: <Avatar variant="empty" label="Alle" size="small" /> },
]

function ChipGroupDemo() {
  const [quickPick, setQuickPick] = useState<string | null>('Heute')
  const [iconPick, setIconPick] = useState<string | null>('Küche')
  const [duotonePick, setDuotonePick] = useState<string | null>('roof')
  const [shopPick, setShopPick] = useState<string | null>(null)

  return (
    <GallerySection name="ChipGroup">
      <ChipGroup
        label="Ohne Icon, mit keiner Auswahl"
        options={quickPicks}
        none={{ label: 'Ohne Datum', onSelect: () => setQuickPick(null) }}
        value={quickPick}
        onChange={setQuickPick}
      />
      <ChipGroup label="Mit Icon" options={iconChips} value={iconPick} onChange={setIconPick} />
      <ChipGroup label="Mit Avatar" options={avatarChips} value="alex" onChange={noop} />
      <ChipGroup
        label="Duotone mit Ton"
        options={duotoneChips}
        value={duotonePick}
        onChange={setDuotonePick}
      />
      {chipGroupLayouts.map((layout) => (
        <ChipGroup
          key={layout}
          label={`Layout ${layout}`}
          options={shopChips}
          none={{ label: 'Alle Shops', onSelect: () => setShopPick(null) }}
          value={shopPick}
          onChange={setShopPick}
          layout={layout}
        />
      ))}
      {chipGroupLegends.map((legend) => (
        <ChipGroup
          key={legend}
          label={`Legende ${legend}`}
          options={twoChips}
          value="one"
          onChange={noop}
          legend={legend}
        />
      ))}
      <ChipGroup
        label="Mit Feld darunter"
        options={twoChips}
        value="one"
        onChange={noop}
        after={<p className={styles.caption}>after</p>}
      />
      <ChipGroup
        label="Mit Hinweis"
        options={twoChips}
        value="one"
        onChange={noop}
        hint={
          <>
            <Icon name="layout" size="s" />
            hint
          </>
        }
      />
      <ChipGroup
        label="Mit Fehler"
        options={twoChips}
        value={null}
        onChange={noop}
        error="Eine Art wählen."
      />
    </GallerySection>
  )
}

function CompanionDemo() {
  return (
    <GallerySection name="Companion">
      {companionAnimals.map((companion) => (
        <div key={companion} className={styles.figures}>
          {companionPoses.map((pose) => {
            const holding = pose === 'search' ? 'lamp' : 'none'

            return (
              <div key={pose} className={styles.figure}>
                <div className={styles.figureStage}>
                  <Companion companion={companion} pose={pose} holding={holding} />
                </div>
                <span className={styles.caption}>
                  {companion} {pose}
                  {holding === 'lamp' && ' lamp'}
                </span>
              </div>
            )
          })}
        </div>
      ))}
    </GallerySection>
  )
}

function ConfirmDialogDemo() {
  const [open, setOpen] = useState(false)
  const [confirmed, setConfirmed] = useState(0)
  const [openWithAlternative, setOpenWithAlternative] = useState(false)
  const [answer, setAnswer] = useState('keine')
  const [openNotice, setOpenNotice] = useState(false)

  return (
    <GallerySection name="ConfirmDialog">
      <div className={styles.row}>
        <Button variant="danger" onClick={() => setOpen(true)}>
          Löschen
        </Button>
        <ConfirmDialog
          open={open}
          message="„Lampe im Flur tauschen“ löschen?"
          detail="Die Fotos dazu werden mit gelöscht."
          confirmLabel="Löschen"
          onConfirm={() => {
            setOpen(false)
            setConfirmed((count) => count + 1)
          }}
          onCancel={() => setOpen(false)}
        />
        <span className={styles.caption}>{confirmed}-mal bestätigt</span>
      </div>
      <div className={styles.row}>
        <Button onClick={() => setOpenWithAlternative(true)}>Abhaken</Button>
        <ConfirmDialog
          open={openWithAlternative}
          message="„Rauchmelder testen“ war am 15. Juli fällig."
          detail="Der Plan kann ab heute neu zählen."
          confirmLabel="Ab heute verschieben"
          alternative={{
            label: 'Nur abhaken',
            onChoose: () => {
              setOpenWithAlternative(false)
              setAnswer('Nur abhaken')
            },
          }}
          onConfirm={() => {
            setOpenWithAlternative(false)
            setAnswer('Ab heute verschieben')
          }}
          onCancel={() => {
            setOpenWithAlternative(false)
            setAnswer('Abbrechen')
          }}
        />
        <span className={styles.caption}>Zuletzt: {answer}</span>
      </div>
      <div className={styles.row}>
        <Button variant="danger" onClick={() => setOpenNotice(true)}>
          Nur Hinweis
        </Button>
        <ConfirmDialog
          open={openNotice}
          message="„Keller“ hat noch 2 Räume."
          detail="Verschiebt die Räume erst in ein anderes Geschoss. Leer lässt es sich löschen."
          confirmLabel="Verstanden"
          onCancel={() => setOpenNotice(false)}
        />
      </div>
    </GallerySection>
  )
}

const sampleDates = [
  { label: 'Heute', date: '2026-11-15' },
  { label: 'Morgen', date: '2026-11-16' },
]

function DateChoiceDemo() {
  const [date, setDate] = useState<string | null>('2026-11-16')

  return (
    <GallerySection name="DateChoice">
      <DateChoice
        label="Bis wann?"
        options={sampleDates}
        none={{ label: 'Ohne Datum' }}
        date={date}
        suggestion="2026-11-15"
        fieldLabel="Datum"
        onChange={setDate}
      />
      <DateChoice
        label="Mit Fehler"
        options={sampleDates}
        date={null}
        suggestion="2026-11-15"
        fieldLabel="Datum"
        error="Ein Datum wählen."
        onChange={noop}
      />
    </GallerySection>
  )
}

function DateFieldDemo() {
  const [date, setDate] = useState<string | null>('2026-11-20')
  const [labelled, setLabelled] = useState<string | null>('2026-11-20')

  return (
    <GallerySection name="DateField">
      <DateField
        variant="choice"
        label="Datum"
        date={date}
        suggestion="2026-11-15"
        active
        onChange={setDate}
      />
      <DateField
        variant="choice"
        label="Datum, nicht gewählt"
        date="2026-11-15"
        suggestion="2026-11-15"
        active={false}
        onChange={noop}
      />
      <DateField
        variant="choice"
        label="Datum ohne Wert"
        date={null}
        suggestion="2026-11-15"
        active={false}
        onChange={noop}
      />
      <DateField variant="labelled" label="Geplant ab" date={labelled} onChange={setLabelled} />
      <DateField variant="labelled" label="Geplant bis" date={null} onChange={noop} />
    </GallerySection>
  )
}

function DetailFooterDemo() {
  const [deleted, setDeleted] = useState(0)

  return (
    <GallerySection name="DetailFooter">
      <DetailFooter
        doneTo="/dev/components"
        name="Hecke schneiden"
        onDelete={() => setDeleted((count) => count + 1)}
      />
      <DetailFooter
        doneTo="/dev/components"
        name="Dachsanierung"
        detail="Daran hängen 5 Todos und 2 Einkäufe."
        confirmLabel="Alles löschen"
        alternative={{ label: 'Nur das Projekt', onChoose: () => setDeleted((count) => count + 1) }}
        onDelete={() => setDeleted((count) => count + 1)}
      />
      <p className={styles.caption}>Gelöscht: {deleted}</p>
    </GallerySection>
  )
}

function DoneStickerDemo() {
  const [landings, setLandings] = useState(0)

  return (
    <GallerySection name="DoneSticker">
      <div className={styles.row}>
        {doneStickerEntrances.map((entrance) => (
          <DoneSticker key={`${entrance}-${landings}`} year={2026} entrance={entrance} />
        ))}
        <DoneSticker year={null} />
      </div>
      <div className={styles.row}>
        <Button size="small" onClick={() => setLandings((count) => count + 1)}>
          Nochmal
        </Button>
      </div>
    </GallerySection>
  )
}

function EmphasisDemo() {
  return (
    <GallerySection name="Emphasis">
      {emphasisTones.map((tone) => (
        <div key={tone} className={styles.rowText}>
          <RowText
            title={`Ton ${tone}`}
            to={null}
            done={false}
            details={[
              <Emphasis key="due" tone={tone}>
                Morgen
              </Emphasis>,
              <span key="room">Bad</span>,
            ]}
          />
        </div>
      ))}
    </GallerySection>
  )
}

function CopyFieldDemo() {
  return (
    <GallerySection name="CopyField">
      <CopyField label="Kennung" value="ipad-kueche-7f3a@haeusle.local" />
      <CopyField
        label="Neu starten"
        value={'docker compose pull\ndocker compose up -d'}
        labelDisplay="hidden"
      />
    </GallerySection>
  )
}

function FieldNoteDemo() {
  return (
    <GallerySection name="FieldNote">
      {fieldNoteKinds.map((kind) => (
        <FieldNote key={kind} id={`field-note-${kind}`} kind={kind}>
          {kind}
        </FieldNote>
      ))}
    </GallerySection>
  )
}

function IconDemo() {
  return (
    <GallerySection name="Icon">
      {iconSizes.map((size) => (
        <div key={size} className={styles.row}>
          {iconNames.map((name) => (
            <Icon key={name} name={name} size={size} />
          ))}
          <span className={styles.caption}>{size}</span>
        </div>
      ))}
      {iconTones.map((tone) => (
        <div key={tone} className={styles.row}>
          {duotoneIconNames.map((name) => (
            <Icon key={name} name={name} weight="duotone" tone={tone} size="l" />
          ))}
          <span className={styles.caption}>duotone {tone}</span>
        </div>
      ))}
    </GallerySection>
  )
}

const galleryIcons = [
  { name: 'wrench', label: 'Werkzeug' },
  { name: 'flame', label: 'Flamme' },
  { name: 'fan', label: 'Lüfter' },
  { name: 'drop', label: 'Wasser' },
  { name: 'pipe', label: 'Leitung' },
  { name: 'siren', label: 'Melder' },
] as const

const galleryDuotoneIcons = (
  ['house', 'stack', 'paint-roller', 'bathtub', 'cooking-pot', 'solar-panel'] as const
).map((name) => ({ name, label: iconLabels[name] }))

function IconChoiceDemo() {
  const [icon, setIcon] = useState<DuotoneIconName>('house')

  return (
    <GallerySection name="IconChoice">
      {iconTones.map((tone) => (
        <IconChoice
          key={tone}
          label={`In ${tone}`}
          icons={galleryDuotoneIcons}
          value={icon}
          tone={tone}
          onChange={setIcon}
        />
      ))}
    </GallerySection>
  )
}

function NoticeDotDemo() {
  return (
    <GallerySection name="NoticeDot">
      {noticeDotPlacements.map((placement) => (
        <div key={placement} className={styles.row}>
          {noticeDotSizes.map((size) => (
            <div key={size} className={styles.row}>
              <Button size="icon" aria-label={`${placement}, ${size}`}>
                <Icon name="gear" />
                <NoticeDot label="Update verfügbar" size={size} placement={placement} />
              </Button>
              <span className={styles.caption}>
                {placement}, {size}
              </span>
            </div>
          ))}
        </div>
      ))}
    </GallerySection>
  )
}

function IconTileDemo() {
  return (
    <GallerySection name="IconTile">
      <div className={styles.row}>
        {iconTones.map((tone) => (
          <div key={tone} className={styles.row}>
            <IconTile icon="stack" tone={tone} />
            <span className={styles.caption}>{tone}</span>
          </div>
        ))}
      </div>
    </GallerySection>
  )
}

function InlineTextFieldDemo() {
  const [text, setText] = useState('Lampe im Flur tauschen')

  return (
    <GallerySection name="InlineTextField">
      <p className={styles.headline}>
        <InlineTextField label="Titel" value={text} maxLength={200} onCommit={setText} />
      </p>
      <span className={styles.caption}>Gespeichert: {text}</span>
      <p className={styles.headline}>
        <InlineTextField
          label="Mit Fehler"
          value="Restmüll"
          maxLength={200}
          error="Diesen Namen gibt es schon."
          onCommit={noop}
        />
      </p>
    </GallerySection>
  )
}

function ListGroupDemo() {
  return (
    <GallerySection name="ListGroup">
      {listGroupFolds.map((fold) => (
        <ListGroup
          key={fold}
          title={fold}
          count={2}
          fold={fold}
          aside={<MoneyAmount cents={cents(13519)} />}
        >
          <p className={styles.caption}>Inhalt der Gruppe</p>
        </ListGroup>
      ))}
      <ListGroup title="tone brick" count={1} tone="brick">
        <p className={styles.caption}>Inhalt der Gruppe</p>
      </ListGroup>
      <ListGroup
        title="older"
        count={0}
        fold="folded"
        older={{
          label: 'Ältere laden',
          onLoad: async () => {
            await new Promise((resolve) => setTimeout(resolve, 800))
            return false
          },
        }}
      >
        <p className={styles.caption}>Noch nichts geladen</p>
      </ListGroup>
    </GallerySection>
  )
}

function MoveButtonsDemo() {
  const [order, setOrder] = useState(['Dachgeschoss', 'Erdgeschoss', 'Keller'])

  return (
    <GallerySection name="MoveButtons">
      <ul role="list">
        {order.map((name, index) => (
          <li key={name} className={styles.row}>
            <span className={styles.caption}>{name}</span>
            <MoveButtons
              name={name}
              index={index}
              count={order.length}
              onMove={(direction) => {
                const to = direction === 'up' ? index - 1 : index + 1
                setOrder(order.with(index, order[to] ?? name).with(to, name))
              }}
            />
          </li>
        ))}
      </ul>
    </GallerySection>
  )
}

function ListRowDemo() {
  const [done, setDone] = useState(false)

  return (
    <GallerySection name="ListRow">
      <div>
        {listRowDensities.map((density) => (
          <ListRow
            key={density}
            start={<IconTile icon="stack" tone="active" />}
            title={`Dichte ${density}`}
            to="/dev/components"
            details={[<span key="room">Flur</span>, <span key="period">Mär 2027</span>]}
            extra="1 von 6 Todos erledigt"
            amount={<MoneyAmount cents={cents(240000)} precision="euro" />}
            end={<StatusMark tone="active">Läuft</StatusMark>}
            density={density}
          />
        ))}
        <ListRow
          start={<IconTile icon="lightning" tone="honey" />}
          title="Strom"
          to="/dev/components"
          overflow="wrap"
          details={[
            <span key="provider">Muster Energie</span>,
            <Emphasis key="notice" tone="notice">
              kündigen bis 1. Dez.
            </Emphasis>,
          ]}
          amount={<MoneyAmount cents={cents(9500)} precision="euro" />}
          end="im Monat"
        />
        <ListRow
          start={<IconTile icon="lamp" tone="idle" />}
          title="Ohne Betrag"
          to="/dev/components"
          details={[<span key="room">Ganzes Haus</span>]}
          end={<StatusMark tone="idle">Idee</StatusMark>}
        />
      </div>
      <ul role="list">
        <ListRow
          as="li"
          start={<IconTile icon="package" tone="active" />}
          title="Als Listeneintrag, ohne Link, mit Knopf, großer Titel"
          to={null}
          details={[<span key="room">Keller</span>]}
          titleSize="large"
          end={
            <Button variant="ghost" size="icon" aria-label="Bearbeiten">
              <Icon name="pencil-simple" size="s" />
            </Button>
          }
        />
      </ul>
      <ListRow
        as="label"
        start={<Checkbox checked={done} onChange={setDone} label="Als Label mit Checkbox" />}
        title="Als Label mit Checkbox"
        to={null}
        done={done}
        details={[<span key="state">{done ? 'Erledigt' : 'Offen'}</span>]}
      />
    </GallerySection>
  )
}

function KeyFiguresDemo() {
  return (
    <GallerySection name="KeyFigures">
      <KeyFigures
        figures={[
          { label: 'Aktiv', value: 6 },
          { label: 'In 30 Tagen', value: 3 },
          { label: 'Kosten im Jahr', value: <MoneyAmount cents={cents(29400)} precision="euro" /> },
        ]}
      />
    </GallerySection>
  )
}

function LinkCardDemo() {
  return (
    <GallerySection name="LinkCard">
      <div className={styles.stack}>
        <LinkCard
          to="/dev/components"
          icon="package"
          tone="active"
          title="Fliesenkleber kommt morgen"
          detail="2 Pakete unterwegs · 4 Dinge zu kaufen"
        />
        <LinkCard
          to="/dev/components"
          icon="package"
          tone="idle"
          title="4 Dinge zu kaufen"
          detail={null}
        />
        <LinkCard
          to="/dev/components"
          icon="package"
          tone="active"
          title="Fliesenkleber flexibel mit Fugenmörtel für die Wand hinter der Badewanne kommt Do., 12. Nov."
          detail="1 Paket unterwegs"
        />
      </div>
      {linkCardVariants
        .filter((variant) => variant !== 'tile')
        .map((variant) => (
          <div key={variant} className={styles.stack}>
            <LinkCard
              to="/dev/components"
              icon="trash"
              tone="idle"
              title={`Müll, ${variant}`}
              detail="Nächste Abholung · Fr., 20. Nov."
              variant={variant}
            />
            <LinkCard
              to="/dev/components"
              icon="trash"
              tone="idle"
              title={`Müll, ${variant}, hervorgehoben`}
              detail={<Emphasis tone="notice">Morgen früh raus</Emphasis>}
              variant={variant}
            />
            <LinkCard
              to="/dev/components"
              icon="gear"
              tone="idle"
              title={`Einstellungen, ${variant}, mit Punkt`}
              detail={<Emphasis tone="notice">Häusle 0.3.0 ist da</Emphasis>}
              notice="Update verfügbar"
              variant={variant}
            />
            <LinkCard
              to="/dev/components"
              icon="tag"
              tone="idle"
              title={`Kategorien, ${variant}, mit Zahl`}
              detail="Umbenennen oder zusammenführen"
              count={6}
              variant={variant}
            />
          </div>
        ))}
      <div className={styles.stack}>
        <LinkCard
          to="/dev/components"
          icon="trash"
          title="Müll, tile"
          detail="Nächste Abholung · Fr., 20. Nov."
          variant="tile"
        />
        <LinkCard
          onClick={() => {}}
          icon="download-simple"
          title="Exportieren, tile, als Knopf"
          detail={null}
          variant="tile"
        />
      </div>
    </GallerySection>
  )
}

function MissingNoticeDemo() {
  return (
    <GallerySection name="MissingNotice">
      <MissingNotice
        title="Dieses Todo gibt es nicht"
        text="Es wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Nach oben"
        to="/dev/components"
      />
    </GallerySection>
  )
}

const sampleCents = [1780, 13519, 67450, 123456].map(cents)

function MoneyAmountDemo() {
  return (
    <GallerySection name="MoneyAmount">
      {moneyPrecisions.map((precision) => (
        <div key={precision} className={styles.row}>
          {sampleCents.map((amount) => (
            <MoneyAmount key={amount} cents={amount} precision={precision} />
          ))}
          <span className={styles.caption}>{precision}</span>
        </div>
      ))}
    </GallerySection>
  )
}

function MonthBarDemo() {
  const months = (planned: (month: number) => boolean) =>
    Array.from({ length: 12 }, (_, index) => ({
      month: shiftMonth(month('2026-11'), index),
      planned: planned(index),
    }))
  const plans = {
    sky: (index: number) => index % 3 === 2,
    brick: (index: number) => index === 2,
    honey: (index: number) => index % 2 === 0,
    sage: () => false,
    berry: () => true,
    linen: (index: number) => index % 6 === 0,
  } satisfies Record<PaletteTone, (index: number) => boolean>

  return (
    <GallerySection name="MonthBar">
      <div className={styles.stack}>
        {paletteTones.map((tone) => {
          const bar = months(plans[tone])
          return (
            <div key={tone} className={styles.stack}>
              <MonthBar months={bar} label={monthBarLabel(bar)} tone={tone} />
              <span className={styles.caption}>{tone}</span>
            </div>
          )
        })}
      </div>
    </GallerySection>
  )
}

function PageDemo() {
  return (
    <GallerySection name="Page">
      {pageAligns.map((align) => (
        <Page key={align} align={align}>
          <PageHeader title={`align ${align}`} />
          <Button>Speichern</Button>
        </Page>
      ))}
      {pageWidths.map((width) => (
        <Page key={width} width={width}>
          <PageHeader title={`width ${width}`} />
          <Button>Speichern</Button>
        </Page>
      ))}
    </GallerySection>
  )
}

function PageHeaderDemo() {
  return (
    <GallerySection name="PageHeader">
      {noteSizes.map((noteSize) => (
        <PageHeader
          key={noteSize}
          title={`note ${noteSize}`}
          note="Nächste Abholung · Fr., 18. Dez."
          noteSize={noteSize}
        />
      ))}
      {titleSizes.map((size) => (
        <PageHeader key={size} title={`size ${size}`} size={size} />
      ))}
      {leadingAligns.map((leadingAlign) => (
        <PageHeader
          key={leadingAlign}
          size="medium"
          leading={<Checkbox checked={false} onChange={noop} label="Erledigt" />}
          leadingAlign={leadingAlign}
          title={`leading ${leadingAlign}`}
          note="Offen"
        />
      ))}
      {leadingPositions.map((leadingPosition) => (
        <PageHeader
          key={leadingPosition}
          leading={<IconTile icon="stack" tone="sage" />}
          leadingPosition={leadingPosition}
          title={`leading ${leadingPosition}`}
          note="Läuft · Dachboden"
          noteSize="small"
          details={
            <>
              <p>12. Okt. bis 22. Okt.</p>
              <p>Alex ist verantwortlich</p>
            </>
          }
        />
      ))}
      <PageHeader
        title="Projekte"
        note="2 laufen, 3 geplant"
        action={
          <Button variant="primary" size="icon" aria-label="Neues Projekt">
            <Icon name="plus" />
          </Button>
        }
      />
    </GallerySection>
  )
}

function PasswordFieldDemo() {
  return (
    <GallerySection name="PasswordField">
      <PasswordField
        label="Mit hint"
        name="password-hint"
        autoComplete="new-password"
        hint="Andere Geräte melden sich danach ab."
      />
      <PasswordField
        label="Mit minLength"
        name="min-length"
        autoComplete="new-password"
        minLength={12}
      />
      <PasswordField
        label="Mit invalid"
        name="password-invalid"
        autoComplete="current-password"
        invalid
      />
      <PasswordField
        label="Mit error"
        name="password-error"
        autoComplete="current-password"
        error="Das alte Passwort stimmt nicht."
      />
    </GallerySection>
  )
}

function PriorityMarkDemo() {
  return (
    <GallerySection name="PriorityMark">
      <div className={styles.row}>
        {priorities.map((priority) => (
          <div key={priority} className={styles.row}>
            <PriorityMark priority={priority} />
            <span className={styles.caption}>{priority}</span>
          </div>
        ))}
      </div>
    </GallerySection>
  )
}

function QuickAddDemo() {
  const [added, setAdded] = useState<string | null>(null)

  return (
    <GallerySection name="QuickAdd">
      {quickAddVariants.map((variant) => (
        <QuickAdd
          key={variant}
          variant={variant}
          label={`Neuer Eintrag, ${variant}`}
          placeholder={variant === 'inline' ? 'Eintrag hinzufügen' : variant}
          submitLabel="Hinzufügen"
          onAdd={setAdded}
        />
      ))}
      <QuickAdd
        variant="field"
        label="Neuer Eintrag, abgelehnt"
        placeholder="Abgelehnt"
        submitLabel="Hinzufügen"
        error="Diesen Eintrag gibt es schon"
        onAdd={() => false}
      />
      <p className={styles.caption}>
        {added === null ? 'Noch nichts hinzugefügt' : `Hinzugefügt: ${added}`}
      </p>
    </GallerySection>
  )
}

function RollingNumberDemo() {
  const [value, setValue] = useState(9)

  return (
    <GallerySection name="RollingNumber">
      <p className={styles.number}>
        <RollingNumber value={value} />
      </p>
      <div className={styles.row}>
        <Button size="small" onClick={() => setValue((current) => Math.max(0, current - 1))}>
          Minus
        </Button>
        <Button size="small" onClick={() => setValue((current) => current + 1)}>
          Plus
        </Button>
        <Button size="small" onClick={() => setValue((current) => current + 25)}>
          Plus 25
        </Button>
      </div>
    </GallerySection>
  )
}

function RowTextDemo() {
  const [done, setDone] = useState(false)

  return (
    <GallerySection name="RowText">
      <div className={styles.row}>
        <Checkbox checked={done} onChange={setDone} label="Hecke schneiden" />
        <div className={styles.rowText}>
          <RowText
            title="Hecke schneiden"
            to="/dev/components"
            done={done}
            details={['In 10 Tagen', 'Garten']}
          />
        </div>
      </div>
      <div className={styles.rowText}>
        <RowText title="Ohne zweite Zeile" to="/dev/components" done={false} details={[null]} />
      </div>
      <div className={styles.rowText}>
        <RowText title="Ohne Link" to={null} done={false} details={['Nur zum Lesen']} />
      </div>
      {rowTextOverflows.map((overflow) => (
        <div key={overflow} className={styles.rowText}>
          <RowText
            title={`Langer Titel, der bei overflow ${overflow} nicht in eine Zeile passt`}
            to={null}
            done={false}
            details={[
              <span key="provider">Muster Versicherung</span>,
              <span key="rhythm">
                <MoneyAmount cents={cents(115200)} precision="euro" /> im Jahr
              </span>,
              <span key="period">ab 1. Jan. 2027</span>,
            ]}
            overflow={overflow}
          />
        </div>
      ))}
      {rowTextReaches.map((reach) => (
        <div key={reach} className={rows.row}>
          <IconTile icon="stack" tone="active" />
          <div className={rows.text}>
            <RowText
              title={`Tippfläche ${reach}`}
              to="/dev/components"
              done={false}
              details={[<span key="room">Flur</span>, <span key="period">Mär 2027</span>]}
              reach={reach}
            />
          </div>
          <MoneyAmount cents={cents(240000)} precision="euro" />
        </div>
      ))}
    </GallerySection>
  )
}

function SectionDemo() {
  return (
    <GallerySection name="Section">
      {sectionAligns.map((align) => (
        <Section
          key={align}
          title={`align ${align}`}
          align={align}
          action={
            <Button variant="ghost" size="small">
              Alle
            </Button>
          }
        >
          <Button>Müllkalender importieren</Button>
        </Section>
      ))}
      {sectionSpacings.map((spacing) => (
        <Section key={spacing} title={`spacing ${spacing}`} spacing={spacing}>
          <p>Abstand zur Überschrift</p>
        </Section>
      ))}
      <Section title="Mit Notiz" note="Steht unter der Überschrift">
        <p>Inhalt</p>
      </Section>
      {sectionHeads.map((head) => (
        <Section
          key={head}
          title={`head ${head}`}
          head={head}
          action={
            <Button size="icon" aria-label="Weiter">
              <Icon name="caret-right" size="s" />
            </Button>
          }
        >
          <p>Knopf mit voller Tippfläche</p>
        </Section>
      ))}
    </GallerySection>
  )
}

function SegmentedControlDemo() {
  const [priority, setPriority] = useState<Priority>('high')

  return (
    <GallerySection name="SegmentedControl">
      {legendDisplays.map((legend) => (
        <div key={legend}>
          <SegmentedControl
            label="Wie wichtig?"
            options={[
              { value: 'high', label: 'Hoch', icon: <PriorityMark priority="high" /> },
              { value: 'medium', label: 'Mittel', icon: <PriorityMark priority="medium" /> },
              { value: 'low', label: 'Niedrig' },
            ]}
            value={priority}
            onChange={setPriority}
            legend={legend}
          />
          <p className={styles.caption}>legend {legend}</p>
        </div>
      ))}
    </GallerySection>
  )
}

function TextFieldDemo() {
  const [shop, setShop] = useState('Bauhaus')
  const [note, setNote] = useState(
    'Die weiße, nicht die transparente.\nZwei Kartuschen reichen fürs Bad.',
  )
  const [digitsError, setDigitsError] = useState(true)

  return (
    <GallerySection name="TextField">
      {textFieldTypes.map((type) => (
        <TextField key={type} label={`Typ ${type}`} name={type} type={type} />
      ))}
      <TextField label="Mit Fehler" name="invalid" type="email" defaultValue="alex@" invalid />
      <TextField label="Mit onCommit" type="text" value={shop} onCommit={setShop} />
      <TextField
        label="Mit suggestions"
        name="suggestions"
        type="text"
        suggestions={['Bauhaus', 'Hornbach', 'Holzhof Linde']}
      />
      {textFieldWidths.map((width) => (
        <TextField
          key={width}
          label={`Breite ${width} mit hint`}
          name={`hint-${width}`}
          type="integer"
          width={width}
          hint="Darf leer bleiben."
        />
      ))}
      <TextField
        label="Mit error, nimmt nur Ziffern"
        type="integer"
        value=""
        error={digitsError ? 'Nur Ziffern eintragen.' : undefined}
        onCommit={(text) => {
          const fits = /^\d*$/.test(text)
          setDigitsError(!fits)
          return fits
        }}
      />
      <p className={styles.caption}>Gespeichert: {shop === '' ? 'leer' : shop}</p>
      <TextField
        label="Mehrere Zeilen mit onCommit"
        type="multiline"
        value={note}
        onCommit={setNote}
      />
      <p className={styles.caption}>Gespeichert: {note === '' ? 'leer' : note}</p>
      {textFieldHeights.map((height) => (
        <TextField
          key={height}
          label={`Höhe ${height}`}
          name={`height-${height}`}
          type="multiline"
          height={height}
        />
      ))}
      {textFieldLabelDisplays.map((labelDisplay) => (
        <Fragment key={labelDisplay}>
          <p className={styles.caption}>labelDisplay {labelDisplay}</p>
          <TextField
            label="Notiz"
            labelDisplay={labelDisplay}
            name={`label-${labelDisplay}`}
            type="text"
          />
        </Fragment>
      ))}
    </GallerySection>
  )
}

function ThemeSwitchDemo() {
  return (
    <GallerySection name="ThemeSwitch">
      {themeSwitchVariants.map((variant) => (
        <div key={variant} className={variant === 'labelled' ? styles.tiles : styles.row}>
          {themes.map((theme) => (
            <div key={theme} className={styles.row}>
              <ThemeSwitch theme={theme} onToggleTheme={noop} variant={variant} />
              <span className={styles.caption}>
                {variant} {theme}
              </span>
            </div>
          ))}
        </div>
      ))}
    </GallerySection>
  )
}

function TileChoiceDemo() {
  const [icon, setIcon] = useState<IconName>('fan')
  const options = galleryIcons.map((choice) => ({
    value: choice.name,
    label: choice.label,
    image: <Icon name={choice.name} size="l" />,
  }))

  return (
    <GallerySection name="TileChoice">
      {tileChoiceOptionLabels.map((optionLabel) => (
        <TileChoice
          key={optionLabel}
          label={`Name ${optionLabel}${optionLabel === 'visible' ? ', 3 Spalten' : ''}`}
          options={options}
          value={icon}
          onChange={setIcon}
          columns={optionLabel === 'visible' ? 3 : undefined}
          optionLabel={optionLabel}
        />
      ))}
      {tileChoiceLooks.map((look) => (
        <TileChoice
          key={look}
          label={`Look ${look}`}
          options={options}
          value={icon}
          onChange={setIcon}
          optionLabel="hidden"
          look={look}
        />
      ))}
      <TileChoice
        label="Mit Hinweis, nichts gewählt"
        options={options.slice(0, 3)}
        value={null}
        onChange={setIcon}
        columns={3}
        hint="Hinweis unter den Kacheln"
      />
    </GallerySection>
  )
}

function ToastDemo() {
  const [shown, setShown] = useState<'message' | 'action' | null>(null)

  return (
    <GallerySection name="Toast">
      <div className={styles.row}>
        <Button size="small" onClick={() => setShown('message')}>
          Meldung zeigen
        </Button>
        <Button size="small" onClick={() => setShown('action')}>
          Meldung mit Knopf zeigen
        </Button>
      </div>
      {shown === 'message' && (
        <Toast
          title="Nicht gespeichert"
          detail="„Hecke schneiden“, „Dach prüfen“, „Keller“ und 2 weitere"
          onClose={() => setShown(null)}
        />
      )}
      {shown === 'action' && (
        <Toast
          title="Neue Version"
          detail="Speichere vorher, was du gerade tippst."
          action={{ label: 'Neu laden', onClick: () => setShown(null) }}
          onClose={() => setShown(null)}
        />
      )}
    </GallerySection>
  )
}

function LoadMoreDemo() {
  const [loaded, setLoaded] = useState(3)
  const all = 9

  return (
    <GallerySection name="LoadMore">
      <p className={styles.caption}>
        {loaded} von {all} geladen
      </p>
      {loaded < all && (
        <LoadMore
          label="Weitere laden"
          onLoad={async () => {
            await new Promise((resolve) => setTimeout(resolve, 800))
            setLoaded((count) => count + 3)
          }}
        />
      )}
    </GallerySection>
  )
}

function FileChoiceDemo() {
  const [name, setName] = useState<string | null>(null)

  return (
    <GallerySection name="FileChoice">
      <FileChoice
        title="Kalenderdatei wählen"
        hint="Die .ics-Datei aus dem Abfallkalender der Stadt"
        image={<IconTile icon="file-text" tone="idle" />}
        accept=".ics,text/calendar"
        onChoose={(file) => setName(file.name)}
      />
      <p className={styles.caption}>{name ?? 'Noch keine Datei gewählt'}</p>
      <FileChoice
        title="Kalenderdatei wählen"
        hint="Gesperrt, solange eine Datei gelesen wird"
        image={<IconTile icon="file-text" tone="idle" />}
        accept=".ics,text/calendar"
        disabled
        onChoose={(file) => setName(file.name)}
      />
    </GallerySection>
  )
}

const statusMarkLabels = {
  idle: 'Idee',
  planned: 'Geplant',
  active: 'Läuft',
  done: 'Erledigt',
} satisfies Record<StatusTone, string>

function SheetDemo() {
  const sheet = useRef<SheetHandle>(null)

  return (
    <GallerySection name="Sheet">
      <div className={styles.row}>
        <Button onClick={() => sheet.current?.open()}>Blatt öffnen</Button>
      </div>
      <Sheet ref={sheet} title="Neue Notiz">
        <div className={styles.component}>
          <TextField label="Was gibt es zu merken?" name="note" type="text" autoComplete="off" />
          <Button size="small" onClick={() => sheet.current?.close()}>
            Schließen
          </Button>
        </div>
      </Sheet>
    </GallerySection>
  )
}

function SheetActionsDemo() {
  const [answer, setAnswer] = useState('keine')

  return (
    <GallerySection name="SheetActions">
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setAnswer('Anlegen')
        }}
      >
        <SheetActions submitLabel="Anlegen" onCancel={() => setAnswer('Abbrechen')} />
      </form>
      <span className={styles.caption}>Zuletzt: {answer}</span>
    </GallerySection>
  )
}

function StatusMarkDemo() {
  return (
    <GallerySection name="StatusMark">
      {statusMarkSizes.map((size) => (
        <div key={size} className={styles.row}>
          {statusTones.map((tone) => (
            <StatusMark key={tone} tone={tone} size={size}>
              {statusMarkLabels[tone]}
            </StatusMark>
          ))}
        </div>
      ))}
      <div className={styles.row}>
        {statusTones.map((tone) => (
          <StatusMark key={tone} tone={tone} />
        ))}
        <span className={styles.caption}>ohne Text</span>
      </div>
    </GallerySection>
  )
}

function SegmentBarDemo() {
  const max = 5
  const [done, setDone] = useState(2)

  return (
    <GallerySection name="SegmentBar">
      {segmentBarCelebrations.map((celebration) => (
        <SegmentBar
          key={celebration}
          label={`${done} von ${max} Todos erledigt, ${celebration}`}
          value={done}
          max={max}
          celebration={celebration}
        />
      ))}
      <div className={styles.row}>
        <Button size="small" onClick={() => setDone((count) => (count + 1) % (max + 1))}>
          Weiter
        </Button>
      </div>
    </GallerySection>
  )
}

function StepBarDemo() {
  const steps = ['Datei', 'Zuordnen', 'Prüfen']
  const [current, setCurrent] = useState(1)

  return (
    <GallerySection name="StepBar">
      {stepBarLabels.map((labels) => (
        <StepBar key={labels} label="Schritte" steps={steps} current={current} labels={labels} />
      ))}
      <div className={styles.row}>
        <Button size="small" onClick={() => setCurrent((step) => (step + 1) % (steps.length + 1))}>
          Weiter
        </Button>
      </div>
    </GallerySection>
  )
}

function ControlRowDemo() {
  return (
    <GallerySection name="ControlRow">
      <ControlRow label="Zeile mit Steuerelement" note="Switch und TimeField setzen es rechts ein">
        {({ labelId }) => <span aria-labelledby={labelId}>Steuerelement</span>}
      </ControlRow>
    </GallerySection>
  )
}

function SwitchDemo() {
  const [on, setOn] = useState(true)

  return (
    <GallerySection name="Switch">
      <Switch label="Aus" note="Beispiel ohne Haken" checked={false} onChange={noop} />
      <Switch label="An" note="Beispiel mit Haken" checked onChange={noop} />
      <Switch label="Zum Ausprobieren" note="Wechselt beim Tippen" checked={on} onChange={setOn} />
      <Switch
        label="Mit Kachel"
        note="Kachel vorn über start"
        start={<IconTile icon="trash" tone="sage" />}
        checked
        onChange={noop}
      />
    </GallerySection>
  )
}

function TimeFieldDemo() {
  const [time, setTime] = useState('07:30')

  return (
    <GallerySection name="TimeField">
      <TimeField
        label="Zum Ausprobieren"
        note="Speichert beim Verlassen"
        value={time}
        onChange={setTime}
      />
    </GallerySection>
  )
}

function TodoRowDemo() {
  return (
    <GallerySection name="TodoRow">
      {checkboxEdges.map((edge) => (
        <div key={edge}>
          <ul role="list">
            <TodoRow
              title={`Fugen ausbessern, ${edge}`}
              completed={false}
              priority="medium"
              noisy={false}
              due={{ label: 'Morgen', urgent: false }}
              place={['Bad']}
              person={{ initials: 'A', tone: 'sage', name: 'Alex' }}
              claim={null}
              onCompletedChange={noop}
              onClaimedChange={noop}
              deleted={false}
              onDelete={noop}
              onSettling={noop}
              reschedule={null}
              to="/dev/components"
              edge={edge}
            />
          </ul>
          <span className={styles.caption}>edge {edge}</span>
        </div>
      ))}
    </GallerySection>
  )
}

function ToneChoiceDemo() {
  const [tone, setTone] = useState<PaletteTone>('sky')

  return (
    <GallerySection name="ToneChoice">
      <ToneChoice label="Farbe" value={tone} onChange={setTone} icon="house" />
      <ToneChoice label="Ohne Icon" value={tone} onChange={setTone} />
    </GallerySection>
  )
}
