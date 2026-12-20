package dev.lumo

val delays = linkedMapOf("Again" to 0L, "Hard" to 600_000L, "Good" to 86_400_000L, "Easy" to 259_200_000L)
fun dueAt(now: Long, rating: String) = now + delays.getValue(rating)
fun matches(input: String, accepted: List<String>) = accepted.any {
    it.trim().trimEnd('.', '!', '?').equals(input.trim().trimEnd('.', '!', '?'), ignoreCase = true)
}
