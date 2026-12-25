// A0 letter cards: a big picture card for each letter (big and small letter, its name, a picture word, Arabic).
import { useApp } from '../../store';
import { AudioButton } from '../AudioButton';
import { Ar } from '../ui';
import { NextButton, Shell, type ActivityProps } from './common';

const TONES = ['bg-sky-50', 'bg-sun-50', 'bg-coral-50', 'bg-mint-50', 'bg-navy-50'];

export function AlphabetCards({ activity, onDone }: ActivityProps<'alphabet'>) {
  const { data } = useApp();
  return (
    <Shell activity={activity}>
      <div className="grid gap-4 sm:grid-cols-2">
        {activity.letters.map((x, k) => (
          <article key={x.letter} className={`flex flex-col gap-3 rounded-3xl border-2 border-navy-100 p-4 ${TONES[k % TONES.length]}`} aria-label={`Letter ${x.letter}`}>
            <div className="flex items-center gap-4">
              <div className="grid h-28 w-36 shrink-0 place-items-center rounded-2xl bg-white shadow-card" aria-hidden="true">
                <span className="text-6xl font-bold leading-none text-navy">{x.letter}<span className="text-coral">{x.small}</span></span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><b className="text-2xl text-navy">{x.name}</b><AudioButton text={x.letter} size="sm" label={`Listen: the letter ${x.letter}`} /></div>
                {x.nameAr && <p className="font-arabic text-lg text-sky-900" dir="rtl" lang="ar">{x.nameAr}</p>}
                <p className="text-navy-500">{x.hint}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
              <span className="text-5xl leading-none" role="img" aria-label={x.word}>{x.emoji}</span>
              <div className="min-w-0 flex-1">
                <p className="text-xl font-bold text-navy"><span className="text-coral">{x.letter}</span> is for {x.word}</p>
                {x.ar && <p className="font-arabic text-lg text-sky-900" dir="rtl" lang="ar">{x.ar}</p>}
              </div>
              <AudioButton text={`${x.letter} is for ${x.word}.`} size="sm" label={`Listen: ${x.letter} is for ${x.word}`} />
            </div>
          </article>
        ))}
      </div>
      {data.settings.arabic && <Ar className="mt-3">انظر إلى الحروف واستمع إليها، ثم اضغط إنهاء.</Ar>}
      <NextButton last label="I know these letters" onClick={() => onDone({ score: 0, total: 0 })} />
    </Shell>
  );
}
