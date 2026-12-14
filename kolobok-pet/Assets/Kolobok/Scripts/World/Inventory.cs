using System.Collections.Generic;
using UnityEngine;

namespace Kolobok.World
{
    /// <summary>Запасы игрока: урожай по видам растений, семена, лекарства.</summary>
    public class Inventory : MonoBehaviour
    {
        public int seeds = 3;
        public int medicine = 2;

        readonly Dictionary<Data.PlantInfo, int> _crops = new Dictionary<Data.PlantInfo, int>();

        public int GetCrop(Data.PlantInfo plant) => _crops.TryGetValue(plant, out int n) ? n : 0;

        public void AddCrop(Data.PlantInfo plant, int amount)
        {
            _crops.TryGetValue(plant, out int n);
            _crops[plant] = n + amount;
        }

        public bool TakeCrop(Data.PlantInfo plant, int amount)
        {
            if (GetCrop(plant) < amount) return false;
            _crops[plant] -= amount;
            return true;
        }
    }
}
