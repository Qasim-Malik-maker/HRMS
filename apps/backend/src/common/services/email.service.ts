import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  constructor(private configService: ConfigService) {}

  async sendVerificationEmail(
    email: string,
    token: string,
    firstName: string,
  ): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const verificationUrl = `${frontendUrl}/verify-email?token=${token}`;

    // In production, use a proper email service (SendGrid, AWS SES, etc.)
    console.log(`📧 Verification email would be sent to ${email}`);
    console.log(`🔗 Verification URL: ${verificationUrl}`);

    // TODO: Implement actual email sending
    // Example with nodemailer or SendGrid
  }

  async sendPasswordResetEmail(
    email: string,
    token: string,
  ): Promise<void> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL');
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;

    // In production, use a proper email service
    console.log(`📧 Password reset email would be sent to ${email}`);
    console.log(`🔗 Reset URL: ${resetUrl}`);

    // TODO: Implement actual email sending
  }

  async sendWelcomeEmail(
    email: string,
    firstName: string,
  ): Promise<void> {
    console.log(`📧 Welcome email would be sent to ${email}`);
    // TODO: Implement actual email sending
  }

  async sendLeaveApplicationConfirmation(
    email: string,
    leaveRequest: any,
  ): Promise<void> {
    console.log(`📧 Leave application confirmation sent to ${email}`);
    console.log(`Leave: ${leaveRequest.startDate} to ${leaveRequest.endDate}`);
    // TODO: Implement actual email sending
  }

  async sendLeaveApprovalNotification(
    email: string,
    employeeName: string,
    leaveRequest: any,
    isApproved: boolean = false,
  ): Promise<void> {
    if (isApproved) {
      console.log(`📧 Leave approval notification sent to ${email}`);
      console.log(`Leave approved for ${employeeName}`);
    } else {
      console.log(`📧 Leave approval request sent to ${email}`);
      console.log(`Please approve leave for ${employeeName}`);
    }
    // TODO: Implement actual email sending
  }

  async sendLeaveRejectionNotification(
    email: string,
    employeeName: string,
    leaveRequest: any,
    reason: string,
  ): Promise<void> {
    console.log(`📧 Leave rejection notification sent to ${email}`);
    console.log(`Leave rejected for ${employeeName}. Reason: ${reason}`);
    // TODO: Implement actual email sending
  }

  async sendPayslipEmail(
    email: string,
    employeeName: string,
    payroll: any,
  ): Promise<void> {
    console.log(`📧 Payslip email sent to ${email}`);
    console.log(`Payslip for ${employeeName} - Month: ${payroll.month}, Net Salary: ${payroll.netSalary}`);
    // TODO: Implement actual email sending with payslip PDF attachment
  }
}

