#pragma once
#include <time.h>

/**
 * Initialise NTP and sync system clock.
 * Call once after WiFi connects.
 */
inline void initNTP(const char* tz = "IST-5:30") {
  configTime(0, 0, "pool.ntp.org", "time.google.com");
  setenv("TZ", tz, 1);
  tzset();
  // Wait up to 5s for sync
  struct tm t;
  int tries = 0;
  while (!getLocalTime(&t) && tries++ < 10) delay(500);
}

/** Returns "YYYY-MM-DD" */
inline String getDateStr() {
  struct tm t;
  if (!getLocalTime(&t)) return "1970-01-01";
  char buf[11];
  strftime(buf, sizeof(buf), "%Y-%m-%d", &t);
  return String(buf);
}

/** Returns "HH:MM:SS" */
inline String getTimeStr() {
  struct tm t;
  if (!getLocalTime(&t)) return "00:00:00";
  char buf[9];
  strftime(buf, sizeof(buf), "%H:%M:%S", &t);
  return String(buf);
}
