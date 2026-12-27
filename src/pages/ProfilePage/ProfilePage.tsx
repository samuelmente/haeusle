import { Card } from '@/components/ui/Card/Card'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { TextField } from '@/components/ui/TextField/TextField'
import { TileChoice } from '@/components/ui/TileChoice/TileChoice'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { Companion } from '@/components/blocks/Companion/Companion'
import { companionAnimals, companionNames } from '@/components/blocks/Companion/Companion.variants'
import { PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { personLimits, useProfile } from '@/data/people'
import styles from './ProfilePage.module.css'

export function ProfilePage() {
  const { person, setInitials, setTone, setCompanion } = useProfile()

  return (
    <Page>
      <PageHeader title="Profil" />
      <Card>
        <div className={styles.profile}>
          <div className={styles.head}>
            <span aria-hidden="true">
              <PersonAvatar person={person} size="profile" />
            </span>
            <div className={styles.text}>
              <h2 className={styles.name}>{person.name}</h2>
              <p className={styles.note}>Angemeldet auf diesem Gerät</p>
            </div>
          </div>
          <TextField
            label="Initialen"
            type="initials"
            width="short"
            autoComplete="off"
            maxLength={personLimits.initials}
            value={person.initials}
            onCommit={(initials) => {
              if (initials !== '') setInitials(initials)
            }}
          />
          <ToneChoice
            label="Farbe für Avatar und Zuständigkeit"
            value={person.tone}
            onChange={setTone}
          />
          <TileChoice
            label="Figur"
            options={companionAnimals.map((companion) => ({
              value: companion,
              label: companionNames[companion],
              image: (
                <span className={styles.figure}>
                  <Companion companion={companion} pose="sit" />
                </span>
              ),
            }))}
            value={person.companion}
            onChange={setCompanion}
            columns={companionAnimals.length}
          />
        </div>
      </Card>
    </Page>
  )
}
