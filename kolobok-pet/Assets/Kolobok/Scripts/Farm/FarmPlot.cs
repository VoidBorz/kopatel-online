using UnityEngine;

namespace Kolobok.Farm
{
    /// <summary>Грядка: посадка семян, полив, сбор урожая в инвентарь игрока.</summary>
    public class FarmPlot : MonoBehaviour
    {
        public World.Inventory inventory;
        public Data.PlantInfo[] availableSeeds;

        public Plant Current { get; private set; }

        public bool IsEmpty => Current == null || Current.info == null;

        public bool PlantSeed(Data.PlantInfo seed = null)
        {
            if (!IsEmpty) return false;
            if (inventory == null || inventory.seeds <= 0) return false;
            if (seed == null && (availableSeeds == null || availableSeeds.Length == 0)) return false;

            inventory.seeds--;
            Current = gameObject.AddComponent<Plant>();
            Current.Init(seed != null ? seed : availableSeeds[0]);
            return true;
        }

        public bool Water()
        {
            if (IsEmpty) return false;
            Current.Water();
            return true;
        }

        /// <summary>Собрать урожай; кладёт его в инвентарь. Возвращает количество.</summary>
        public int Harvest()
        {
            if (IsEmpty) return 0;
            var info = Current.info;
            int amount = Current.Harvest();
            if (amount > 0 && inventory != null) inventory.AddCrop(info, amount);
            return amount;
        }

        /// <summary>Восстановить растущее растение после загрузки (используется BrainPersistence).</summary>
        public void RestoreGrowing(float growth)
        {
            if (availableSeeds == null || availableSeeds.Length == 0) return;
            if (!IsEmpty) return;
            Current = gameObject.AddComponent<Plant>();
            Current.Init(availableSeeds[0]);
            Current.Restore(growth);
        }
    }
}
