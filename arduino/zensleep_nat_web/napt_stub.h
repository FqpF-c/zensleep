#ifndef NAPT_STUB_H
#define NAPT_STUB_H

// Minimal stub declarations so the sketch links even if NAPT is not available.
// These stubs do nothing; they let the sketch compile and run the web UI.
#ifdef __cplusplus
extern "C" {
#endif

void ip_napt_init(int a, int b);
void ip_napt_enable_no(int a, int b);

#ifdef __cplusplus
}
#endif

#endif // NAPT_STUB_H
