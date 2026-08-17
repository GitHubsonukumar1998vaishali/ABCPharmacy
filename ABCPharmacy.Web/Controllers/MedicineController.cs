using Microsoft.AspNetCore.Mvc;

namespace ABCPharmacy.Web.Controllers
{
    public class MedicineController : Controller
    {
        public IActionResult Index() => RedirectToAction("Index", "Home");
        public IActionResult Add() => RedirectToAction("Index", "Home");
    }
}
