using ABCPharmacy.API.Interfaces;
using ABCPharmacy.API.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

// DIP — depend on abstractions, not concrete classes
builder.Services.AddScoped<IMedicineService, MedicineService>();
builder.Services.AddScoped<ISaleService, SaleService>();

var allowedOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("ABCPharmacyPolicy", policy =>
        policy.WithOrigins(allowedOrigins)
              .WithMethods("GET", "POST", "DELETE")
              .WithHeaders("Content-Type", "Authorization"));
});

var app = builder.Build();

app.UseCors("ABCPharmacyPolicy");
app.UseAuthorization();
app.MapControllers();

app.Run();
