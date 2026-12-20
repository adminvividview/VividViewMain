/** "+91 90002 19712" → tel:+919000219712 */
export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;
