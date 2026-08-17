using Microsoft.AspNetCore.Mvc;
using ABCPharmacy.API.Interfaces;
using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SalesController : ControllerBase
    {
        private readonly ISaleService _saleService;
        private readonly IMedicineService _medicineService;

        public SalesController(ISaleService saleService, IMedicineService medicineService)
        {
            _saleService = saleService;
            _medicineService = medicineService;
        }

        [HttpGet]
        public IActionResult GetAll() => Ok(_saleService.GetAll());

        [HttpPost]
        public IActionResult Add([FromBody] Sale sale)
        {
            var medicine = _medicineService.GetById(sale.MedicineId);
            if (medicine == null) return BadRequest("Medicine not found.");
            if (sale.QuantitySold <= 0) return BadRequest("Quantity must be greater than zero.");
            if (sale.QuantitySold > medicine.Quantity) return BadRequest("Insufficient stock.");

            sale.MedicineName = medicine.FullName;
            sale.PriceAtSale = medicine.Price;

            medicine.Quantity -= sale.QuantitySold;
            _medicineService.Update(medicine);

            return Ok(_saleService.Add(sale));
        }
    }
}
