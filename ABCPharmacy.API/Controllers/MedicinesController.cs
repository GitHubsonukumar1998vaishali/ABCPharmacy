using Microsoft.AspNetCore.Mvc;
using ABCPharmacy.API.Interfaces;
using ABCPharmacy.API.Models;

namespace ABCPharmacy.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MedicinesController : ControllerBase
    {
        private readonly IMedicineService _medicineService;

        public MedicinesController(IMedicineService medicineService)
        {
            _medicineService = medicineService;
        }

        [HttpGet]
        public IActionResult GetAll([FromQuery] string? search) =>
            Ok(_medicineService.GetAll(search));

        [HttpGet("{id}")]
        public IActionResult GetById(Guid id)
        {
            var medicine = _medicineService.GetById(id);
            return medicine == null ? NotFound() : Ok(medicine);
        }

        [HttpPost]
        public IActionResult Add([FromBody] Medicine medicine)
        {
            var created = _medicineService.Add(medicine);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(Guid id)
        {
            var deleted = _medicineService.Delete(id);
            return deleted ? NoContent() : NotFound();
        }
    }
}
