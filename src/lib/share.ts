// What we give to others: always the live address, never the test one (SPEC section 18).
/** The one address on the poster and in the WhatsApp message. It is typed here once, and nothing about the test site can change it. */
export const LIVE = 'https://palanalearns.com/';
/** Opens WhatsApp with a message that is ready to send. Nothing opens before a tap. */
export const shareAddress = (message: string) => `https://wa.me/?text=${encodeURIComponent(`${message} ${LIVE}`)}`;
/** The three pictures on the Parents page: how to put the kite on the phone's screen by hand. */
export const STEPS_TO_KEEP = ['keep1', 'keep2', 'keep3'] as const;
