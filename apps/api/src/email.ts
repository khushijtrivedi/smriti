type Copy = { subject: string; heading: string; intro: string };

const SIGN_IN: Copy = {
  subject: 'Your Smriti sign-in code',
  heading: 'Sign in to Smriti',
  intro: 'Use this code to sign in to your account.',
};

const COPY: Record<string, Copy> = {
  'sign-in': SIGN_IN,
  'email-verification': {
    subject: 'Verify your email for Smriti',
    heading: 'Welcome to Smriti',
    intro: 'Use this code to verify your email and finish creating your account.',
  },
  'forget-password': {
    subject: 'Reset your Smriti password',
    heading: 'Set a new password',
    intro: 'Use this code to set a new password for your account.',
  },
};

export function otpEmail(type: string, otp: string) {
  const c = COPY[type] ?? SIGN_IN;

  const text = `${c.heading}\n\n${c.intro}\n\nYour code: ${otp}\n\nIt expires in 10 minutes. If you didn't ask for this, you can ignore this email.\n\n— Smriti`;

  const html = `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#fafaf9;font-family:Georgia,'Times New Roman',serif;color:#292524;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fafaf9;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#ffffff;border:1px solid #e7e5e4;border-radius:16px;padding:32px;">
            <tr><td style="font-size:20px;padding-bottom:24px;">Smriti</td></tr>
            <tr><td style="font-size:22px;padding-bottom:8px;">${c.heading}</td></tr>
            <tr><td style="font-size:15px;line-height:1.5;color:#57534e;padding-bottom:24px;">${c.intro}</td></tr>
            <tr>
              <td align="center" style="background:#f5f5f4;border-radius:12px;padding:16px;font-family:'Courier New',monospace;font-size:32px;letter-spacing:8px;font-weight:bold;">
                ${otp}
              </td>
            </tr>
            <tr><td style="font-size:13px;line-height:1.5;color:#78716c;padding-top:24px;">
              This code expires in 10 minutes. If you didn't ask for it, you can ignore this email.
            </td></tr>
          </table>
          <p style="font-size:12px;color:#a8a29e;margin-top:16px;">Smriti · crochet patterns in 3D</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject: c.subject, html, text };
}