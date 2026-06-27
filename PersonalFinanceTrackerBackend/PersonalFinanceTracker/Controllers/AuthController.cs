using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PersonalFinanceTracker.Data;
using PersonalFinanceTracker.DTOs.Auth;
using PersonalFinanceTracker.Helpers;
using PersonalFinanceTracker.Models;
using PersonalFinanceTracker.Services.Interfaces;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly JwtTokenHelper _jwtTokenHelper;
    private readonly PasswordHasher<User> _passwordHasher;
    private readonly IEmailService _emailService;

    public AuthController(
        ApplicationDbContext context,
        JwtTokenHelper jwtTokenHelper,
        IEmailService emailService)
    {
        _context = context;
        _jwtTokenHelper = jwtTokenHelper;
        _emailService = emailService;
        _passwordHasher = new PasswordHasher<User>();
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto request)
    {
        if (_context.Users.Any(u => u.Email == request.Email))
        {
            return BadRequest(new { message = "Email already registered" });
        }

        var user = new User
        {
            FullName = request.FullName,
            Email = request.Email
        };

        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        // ✅ Send Welcome Email
        var subject = "Welcome to Personal Finance Tracker 🎉";

        var body = $@"
        <h2>Welcome, {user.FullName}!</h2>
        <p>Your account has been successfully created.</p>

        <p>You can now:</p>
        <ul>
            <li>Track your income and expenses</li>
            <li>Analyze your financial data</li>
            <li>Set budgets and alerts</li>
        </ul>

        <p>Start managing your finances smarter today 💰</p>

        <br/>
        <p>Thanks & Regards,<br/>Personal Finance Tracker Team</p>
    ";

        try
        {
            await _emailService.SendEmailAsync(user.Email, subject, body);
        }
        catch (Exception ex)
        {
            // ❗ Don't block registration if email fails
            Console.WriteLine("Email error: " + ex.Message);
        }

        return Ok(new { message = "User registered successfully and email sent" });
    }

    [HttpPost("login")]
    public IActionResult Login(LoginDto dto)
    {
        var user = _context.Users.FirstOrDefault(u => u.Email == dto.Email);

        if (user == null)
            return Unauthorized(new { message = "Invalid email" });

        var passwordVerification = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, dto.Password);

        if (passwordVerification == PasswordVerificationResult.Failed)
            return Unauthorized(new { message = "Invalid password" });

        var token = _jwtTokenHelper.GenerateToken(user);

        return Ok(new
        {
            message = "Login successful",
            userId = user.Id,
            userName = user.FullName,
            email = user.Email,
            token = token
        });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword(ForgotPasswordDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);

        if (user == null)
        {
            return BadRequest(new { message = "User with this email does not exist" });
        }

        var resetToken = Guid.NewGuid().ToString();

        user.ResetPasswordToken = resetToken;
        user.ResetPasswordTokenExpiry = DateTime.UtcNow.AddMinutes(30);

        await _context.SaveChangesAsync();

        var resetLink = $"http://localhost:4200/reset-password?email={user.Email}&token={resetToken}";

        var subject = "Reset Your Password";

        var body = $@"
            <h3>Password Reset Request</h3>
            <p>Hello {user.FullName},</p>
            <p>Click the link below to reset your password:</p>
            <p>
                <a href='{resetLink}'>Reset Password</a>
            </p>
            <p>This link will expire in 30 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>";

        try
        {
            await _emailService.SendEmailAsync(user.Email, subject, body);

            return Ok(new
            {
                message = "Reset password link has been sent to your email"
            });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new
            {
                message = "Failed to send reset email",
                error = ex.Message
            });
        }
    }

    [HttpPost("reset-password")]
    public IActionResult ResetPassword(ResetPasswordDto dto)
    {
        var user = _context.Users.FirstOrDefault(u =>
            u.Email == dto.Email &&
            u.ResetPasswordToken == dto.Token &&
            u.ResetPasswordTokenExpiry != null &&
            u.ResetPasswordTokenExpiry > DateTime.UtcNow);

        if (user == null)
        {
            return BadRequest(new { message = "Invalid or expired reset token" });
        }

        user.PasswordHash = _passwordHasher.HashPassword(user, dto.NewPassword);
        user.ResetPasswordToken = null;
        user.ResetPasswordTokenExpiry = null;

        _context.SaveChanges();

        return Ok(new { message = "Password reset successful" });
    }
}