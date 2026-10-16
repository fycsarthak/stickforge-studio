// ──────────────────────────────────────────────────────────
// STICKFORGE STUDIO — client configuration.
// ──────────────────────────────────────────────────────────
export const site = {
  name: 'Stickforge Studio',

  email: 'admin@stickforge-studio.com',        // TODO: confirm inbox
  instagram: 'https://www.instagram.com/priyanshxvisuals', // TODO: real handle
  otherSocial: { label: '', url: '' },     // TODO: optional extra

  // SHOWREEL — pick EXACTLY ONE source (or leave ''):
  //   '/showreel.mp4' | hosted .mp4 | YouTube | Drive file
  showreelSrc: 'https://youtu.be/VO3LMgzZQMQ',

  // CONTACT FORM DELIVERY — pick ONE service:
  //   formspree : formspree.io -> create form -> copy the
  //               ID (the part after /f/) into formKey
  //   web3forms : web3forms.com -> create form -> copy the
  //               access key into formKey
  //   both ''   : visitor's email app opens with the brief
  //               pre-filled (works right now, zero setup)
  formService: 'formspree',
  formKey: 'xvkzdblo',
}
