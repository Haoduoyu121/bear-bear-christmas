import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../assets/assetConfig';
import { MusicToggle } from '../components/MusicToggle';
import { Snowfall } from '../components/Snowfall';
import { SITE } from '../data/site';

interface SplashScreenProps {
  onUnlocked: () => void;
}

type PinStatus = 'idle' | 'wrong' | 'success';

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'] as const;

export function SplashScreen({ onUnlocked }: SplashScreenProps) {
  const [digits, setDigits] = useState('');
  const [status, setStatus] = useState<PinStatus>('idle');
  const [message, setMessage] = useState('');
  const successTimer = useRef<number | null>(null);
  const wrongTimer = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const clearTimers = () => {
    if (successTimer.current) window.clearTimeout(successTimer.current);
    if (wrongTimer.current) window.clearTimeout(wrongTimer.current);
  };

  useEffect(() => clearTimers, []);

  const submit = useCallback(() => {
    if (status !== 'idle') return;
    if (digits.length < 8) {
      setMessage(`还差 ${8 - digits.length} 位数字，再想想。`);
      inputRef.current?.focus();
      return;
    }
    if (digits === SITE.password) {
      setStatus('success');
      setMessage('密码正确。圣诞小镇正在醒来……');
      successTimer.current = window.setTimeout(() => onUnlocked(), 1150);
      return;
    }
    setStatus('wrong');
    setMessage('TRY AGAIN, LITTLE BEAR!');
    wrongTimer.current = window.setTimeout(() => {
      setDigits('');
      setStatus('idle');
      setMessage('');
      inputRef.current?.focus();
    }, 760);
  }, [digits, onUnlocked, status]);

  // 桌面端：即使焦点不在输入框，也可以直接敲数字 / 退格 / 回车
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (status !== 'idle') return;

      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        setDigits((current) => (current.length < 8 ? current + event.key : current));
        setMessage('');
      } else if (event.key === 'Backspace') {
        event.preventDefault();
        setDigits((current) => current.slice(0, -1));
        setMessage('');
      } else if (event.key === 'Enter') {
        event.preventDefault();
        submit();
      } else if (event.key === 'Escape') {
        setDigits('');
        setMessage('');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, submit]);

  const pressKey = (key: string) => {
    if (status !== 'idle') return;
    if (key === 'C') {
      setDigits('');
      setMessage('');
      inputRef.current?.focus();
      return;
    }
    if (key === '⌫') {
      setDigits((current) => current.slice(0, -1));
      setMessage('');
      inputRef.current?.focus();
      return;
    }
    setDigits((current) => (current.length < 8 ? current + key : current));
    setMessage('');
    // 移动端不在每次点击时强行聚焦，避免一直弹出系统键盘；桌面端无妨
  };

  const handleInputChange = (value: string) => {
    if (status !== 'idle') return;
    const next = value.replace(/\D/g, '').slice(0, 8);
    setDigits(next);
    if (message) setMessage('');
  };

  return (
    <main className={`screen splash-screen ${status === 'success' ? 'is-success' : ''}`}>
      <Snowfall count={18} speed={1.35} seed={2024} />
      <div className="splash-vignette" aria-hidden="true" />

      <div className="splash-topbar">
        <div className="splash-topbar__mark">
          <span className="splash-topbar__dot" aria-hidden="true" />
          CHRISTMAS · 2026
        </div>
        <MusicToggle />
      </div>

      <div className="splash-decor-layer" aria-hidden="true">
        <img
          className="splash-decor splash-decor--wreath"
          src={ASSETS.decorations.wreath}
          alt=""
        />
        <img
          className="splash-decor splash-decor--tree"
          src={ASSETS.decorations.miniTree}
          alt=""
        />
        <img
          className="splash-decor splash-decor--bells"
          src={ASSETS.decorations.bells}
          alt=""
        />
      </div>

      <section className={`splash-card paper-panel ${status === 'wrong' ? 'is-wrong' : ''}`}>
        <div className="splash-stamp" aria-hidden="true">
          <span>DEC</span>
          <b>25</b>
        </div>

        <p className="splash-eyebrow">{SITE.subtitle}</p>
        <h1 className="splash-title">
          <span>BEAR BEAR</span>
          <span>CHRISTMAS</span>
        </h1>
        <p className="splash-cn">{SITE.nameCn}</p>

        <div className="ornament-divider" aria-hidden="true">
          <span />
          <b>✦</b>
          <span />
        </div>

        <p className="splash-prompt">输入纪念密码</p>
        <p className="splash-prompt-sub">ENTER OUR LITTLE SECRET</p>

        <div className={`pin-wrap ${status === 'wrong' ? 'is-wrong' : ''} ${status === 'success' ? 'is-success' : ''}`}>
          <div className="pin-slots" aria-hidden="true">
            {Array.from({ length: 8 }, (_, index) => {
              const filled = index < digits.length;
              const current = index === digits.length && status === 'idle';
              return (
                <span
                  key={index}
                  className={`pin-slot ${filled ? 'is-filled' : ''} ${current ? 'is-current' : ''}`}
                >
                  {filled ? '★' : current ? '▮' : '·'}
                </span>
              );
            })}
          </div>
          <input
            ref={inputRef}
            className="pin-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            value={digits}
            onChange={(event) => handleInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') submit();
            }}
            disabled={status !== 'idle'}
            aria-label="八位纪念密码，只接受数字"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            data-testid="pin-input"
          />
        </div>

        <p
          className={`splash-message ${status === 'wrong' ? 'is-error' : ''} ${status === 'success' ? 'is-ok' : ''}`}
          aria-live="polite"
        >
          {message || '八位数字，只有两只熊知道。'}
        </p>

        <div className="pin-keypad" aria-label="数字键盘">
          {KEYPAD_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className={`pin-key ${key === 'C' || key === '⌫' ? 'pin-key--fn' : ''}`}
              onClick={() => pressKey(key)}
              disabled={status !== 'idle'}
              aria-label={key === 'C' ? '清空' : key === '⌫' ? '删除一位' : `数字 ${key}`}
              data-testid={`pin-key-${key}`}
            >
              {key}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`px-btn px-btn--primary splash-submit ${digits.length === 8 ? 'is-ready' : ''}`}
          onClick={submit}
          disabled={status !== 'idle'}
          data-testid="pin-submit"
        >
          {status === 'success' ? 'OPENING…' : '输入密码'}
          <span aria-hidden="true">{status === 'success' ? '✦' : '▸'}</span>
        </button>

        <div className="splash-date">
          <span className="splash-date__star" aria-hidden="true">
            ★
          </span>
          <span>{SITE.startedAt}</span>
          <span className="splash-date__star" aria-hidden="true">
            ★
          </span>
        </div>
      </section>

      <p className="splash-footer">FOR TWO LITTLE BEARS · 2024 → 2026</p>

      {status === 'success' && (
        <div className="splash-success" role="status" aria-live="assertive">
          <div className="splash-success__card paper-panel">
            <img src={ASSETS.characters.cheer} alt="" aria-hidden="true" />
            <p className="pixel-kicker">WELCOME HOME</p>
            <h2>欢迎回家，小熊。</h2>
            <p>正在为你点亮圣诞树……</p>
            <span className="splash-success__dots" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
