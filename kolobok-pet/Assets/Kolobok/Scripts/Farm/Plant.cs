using UnityEngine;

namespace Kolobok.Farm
{
    /// <summary>Растение в горшке/грядке: растёт по таймеру, требует полива, даёт урожай.</summary>
    public class Plant : MonoBehaviour
    {
        public Data.PlantInfo info;
        public bool IsRipe => Growth >= 1f;
        public float Growth { get; private set; }
        public int WatersGiven { get; private set; }

        Transform _sprout;
        Renderer _leaves;

        public void Init(Data.PlantInfo plantInfo)
        {
            info = plantInfo;
            Growth = 0f;
            WatersGiven = 0f;

            _sprout = GameObject.CreatePrimitive(PrimitiveType.Capsule).transform;
            _sprout.name = "Sprout";
            _sprout.SetParent(transform, false);
            _sprout.localPosition = new Vector3(0, 0.3f, 0);
            _sprout.localScale = new Vector3(0.15f, 0.3f, 0.15f);
            _leaves = _sprout.GetComponent<Renderer>();
            _leaves.material.color = new Color(0.5f, 0.7f, 0.4f);
        }

        void Update()
        {
            if (info == null || IsRipe) return;

            float drought = WatersGiven >= info.watersNeeded ? 1f : info.droughtMultiplier;
            // Рост идёт в игровых часах (общий тайминг сцены).
            float gameHours = Kolobok.Core.GameClock.GameHoursPerSecond * Time.deltaTime;
            Growth = Mathf.Min(1f, Growth + gameHours / (info.growHours * drought));

            if (_sprout != null)
            {
                float s = 0.3f + Growth * 0.9f;
                _sprout.localScale = new Vector3(0.15f + Growth * 0.2f, s, 0.15f + Growth * 0.2f);
                if (IsRipe && _leaves != null) _leaves.material.color = info.ripeColor;
            }
        }

        public void Water() => WatersGiven++;

        /// <summary>Восстановить прогресс роста после загрузки (используется BrainPersistence).</summary>
        public void Restore(float growth)
        {
            Growth = Mathf.Clamp01(growth);
        }

        /// <summary>Собрать урожай. Возвращает количество единиц (0, если не спело).</summary>
        public int Harvest()
        {
            if (!IsRipe) return 0;
            int amount = info.yieldAmount;
            if (_sprout != null) Destroy(_sprout.gameObject);
            info = null;
            Growth = 0f;
            return amount;
        }
    }
}
