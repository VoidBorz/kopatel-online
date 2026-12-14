using System.Collections;
using UnityEngine;
using Kolobok.Data;

namespace Kolobok.Pet
{
    /// <summary>
    /// Движение и действия питомца: куда идти, чем заняться.
    /// Мозг (KolobokBrain) и UI вызывают публичные методы; контроллер исполняет их корутинами.
    /// </summary>
    public class KolobokController : MonoBehaviour
    {
        public PetInfo info;
        public Core.NeedsSystem needs;

        public enum Activity { Idle, Moving, Eating, Drinking, Sleeping, Washing, Playing, Petted, Sick }

        public Activity Current { get; private set; } = Activity.Idle;
        public bool Busy => Current != Activity.Idle;

        Vector3 _target;
        System.Action _onArrive;
        Coroutine _routine;

        World.Interactable FindNearest(World.Interactable.Kind kind)
        {
            World.Interactable best = null;
            float bestDist = float.MaxValue;
            foreach (var inter in FindObjectsOfType<World.Interactable>())
            {
                if (inter.kind != kind) continue;
                float d = Vector3.Distance(transform.position, inter.transform.position);
                if (d < bestDist) { bestDist = d; best = inter; }
            }
            return best;
        }

        IEnumerator MoveToThen(Vector3 point, System.Action onArrive)
        {
            Current = Activity.Moving;
            _target = point;
            float arrive = info != null ? info.arriveDistance : 0.15f;
            while (Vector3.Distance(transform.position, point) > arrive)
            {
                float speed = info != null ? info.moveSpeed : 1.6f;
                transform.position = Vector3.MoveTowards(transform.position, point, speed * Time.deltaTime);
                var look = point - transform.position; look.y = 0;
                if (look.sqrMagnitude > 0.001f)
                {
                    var rot = Quaternion.LookRotation(look);
                    float turn = info != null ? info.turnSpeed : 360f;
                    transform.rotation = Quaternion.RotateTowards(transform.rotation, rot, turn * Time.deltaTime);
                }
                yield return null;
            }
            onArrive?.Invoke();
        }

        IEnumerator DoActivity(Activity act, float seconds, System.Action during, System.Action finish)
        {
            Current = act;
            float t = 0f;
            while (t < seconds)
            {
                t += Time.deltaTime;
                during?.Invoke();
                yield return null;
            }
            finish?.Invoke();
            Current = Activity.Idle;
        }

        // ===== Публичные действия =====

        public void GoEat()
        {
            if (Busy) return;
            var bowl = FindNearest(World.Interactable.Kind.Bowl);
            if (bowl == null || !bowl.GetComponent<World.Bowl>().HasFood) return;
            var food = bowl.GetComponent<World.Bowl>().currentFood;
            StartCoroutine(Wrap(MoveToThen(bowl.GetComponent<World.Interactable>().StandPoint(), () =>
                StartCoroutine(DoActivity(Activity.Eating, 2.5f,
                    during: null,
                    finish: () =>
                    {
                        bowl.GetComponent<World.Bowl>().TryEatOnce(food, out var eaten);
                        needs.Feed(eaten != null ? eaten.hungerRestore : 0.3f);
                        needs.Drink(eaten != null ? eaten.thirstRestore : 0.05f);
                        needs.mood = Mathf.Min(1f, needs.mood + (eaten != null ? eaten.moodBonus : 0.03f));
                    })))));
        }

        public void GoDrink()
        {
            if (Busy) return;
            var water = FindNearest(World.Interactable.Kind.Water);
            if (water == null || !water.GetComponent<World.WaterDispenser>().HasWater) return;
            StartCoroutine(Wrap(MoveToThen(water.GetComponent<World.Interactable>().StandPoint(), () =>
                StartCoroutine(DoActivity(Activity.Drinking, 2f,
                    finish: () =>
                    {
                        water.GetComponent<World.WaterDispenser>().TryDrinkOnce();
                        needs.Drink(0.4f);
                    })))));
        }

        public void GoSleep()
        {
            if (Busy) return;
            var bed = FindNearest(World.Interactable.Kind.Bed);
            if (bed == null) return;
            StartCoroutine(Wrap(MoveToThen(bed.GetComponent<World.Interactable>().StandPoint(), () =>
                StartCoroutine(DoActivity(Activity.Sleeping, 8f, finish: () => needs.Rest(1f))))));
        }

        public void GoWash()
        {
            if (Busy) return;
            var tub = FindNearest(World.Interactable.Kind.Bathtub);
            if (tub == null) return;
            StartCoroutine(Wrap(MoveToThen(tub.GetComponent<World.Interactable>().StandPoint(), () =>
                StartCoroutine(DoActivity(Activity.Washing, 3f, finish: () => needs.Wash())))));
        }

        public void Play()
        {
            if (Busy) return;
            var toy = FindNearest(World.Interactable.Kind.Toy);
            if (toy == null) return;
            StartCoroutine(Wrap(MoveToThen(toy.GetComponent<World.Interactable>().StandPoint(), () =>
                StartCoroutine(DoActivity(Activity.Playing, 4f, finish: () => needs.Play(0.45f))))));
        }

        public void EnjoyPetting()
        {
            if (Busy) return;
            StartCoroutine(DoActivity(Activity.Petted, 1.5f, finish: () => needs.Pet_(0.25f)));
        }

        public void Panic()
        {
            if (Busy) return;
            needs.mood = Mathf.Max(0f, needs.mood - 0.05f);
        }

        /// <summary>Прерывает текущее действие (используется при резких событиях).</summary>
        public void Interrupt()
        {
            if (_routine != null) { StopCoroutine(_routine); _routine = null; }
            Current = Activity.Idle;
        }

        IEnumerator Wrap(IEnumerator body)
        {
            _routine = StartCoroutine(body);
            yield return _routine;
            _routine = null;
        }
    }
}
