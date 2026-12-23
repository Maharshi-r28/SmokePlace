export function getBramptonOpenStatus() {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Toronto',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });

    const parts = formatter.formatToParts(now);
    const weekday = parts.find((p) => p.type === 'weekday')?.value || 'Mon';
    const hour = Number(parts.find((p) => p.type === 'hour')?.value || 12);
    const minute = Number(parts.find((p) => p.type === 'minute')?.value || 0);
    const minutesSinceMidnight = hour * 60 + minute;

    const isSunday = weekday === 'Sun';
    const openMinutes = isSunday ? 9 * 60 + 30 : 9 * 60;
    const closeMinutes = 20 * 60; // 8:00 PM

    const isOpen =
      minutesSinceMidnight >= openMinutes && minutesSinceMidnight < closeMinutes;

    return {
      isOpen,
      label: isOpen ? 'Open Now · Until 8:00 PM' : isSunday ? 'Opens Sun 9:30 AM' : 'Opens 9:00 AM ET',
      todayHours: isSunday ? '9:30 AM – 8:00 PM' : '9:00 AM – 8:00 PM',
    };
  } catch {
    return {
      isOpen: true,
      label: 'Daily · 9:00 AM – 8:00 PM',
      todayHours: '9:00 AM – 8:00 PM',
    };
  }
}

export function smoothScrollToProgress(targetProgress, duration = 1100) {
  const maxScroll = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const targetY = targetProgress * maxScroll;
  const startY = window.scrollY;
  const distance = targetY - startY;
  const startTime = performance.now();

  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    window.scrollTo(0, startY + distance * easeInOutCubic(progress));
    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
}
