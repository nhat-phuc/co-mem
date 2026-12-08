export async function sendResetPasswordEmail(to: string, resetUrl: string) {
  console.log('\n========== [MAIL] ==========')
  console.log('To:', to)
  console.log('Reset URL:', resetUrl)
  console.log('============================\n')
  return { success: true, previewUrl: resetUrl }
}
