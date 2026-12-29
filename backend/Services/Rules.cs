using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace IsleOfSecretsApi.Services;

public static class Rules
{
    // IDs are scoped to a single level. Numbers 5–8 use one-based stages.
    public static readonly string[][] Ids = [
        [],
        ["letter","photo","chest"],
        ["workstation","journal","route"],
        ["power","imaged","photo","card","cardIn","synced","captured","gotKey","cabinet","compass","page","done"],
        ["vanished","registerRead","patched","contained","assembled","printed","towers","compass","map","traced","done"],
        ["stage1","stage2","stage3"],
        ["stage1","stage2","stage3","stage4"],
        ["stage1","stage2","stage3"],
        ["stage1","stage2","stage3"]
    ];

    // Verification values supplied with the team's game. Never return them in an API response.
    private static readonly Dictionary<int, string[]> Checks = new()
    {
        [5] = ["b96a0d38366d95ea7922d9589c1c1fa1eede8d1e047a5a97170f212f9cd15d8a", "ef3b013874da9418b1578ec447c45ffa1e13a994d358d18e18e10a4664bbe175", "bb279f30e6e3c4d234e40f89f1432f8ffc5676c37e59c91a8e99c1979f2a17fb"],
        [6] = ["3e23e8160039594a33894f6564e1b1348bbd7a0088d42c4acb73eeaed59c009d", "e233d000c49d657ce1e2279a6716b60ec3779e6c595b93c82136e82712868374", "c58ff20d7b5b5ebf6bb501675124aa5d0dc1fb5e90cace2f07511735a61d911b", "0427287ea1f7b141215c55786c91bc8cd52a9b60c88ec547ccd7ef718911aaaa"],
        [7] = ["cd1d2dfa79f6830fff34e1b1", "3f5d268126bc072373d45bbc", "9ce9bf69f2d440bed32738e7"],
        [8] = ["5666a6046aa5b7165d476f9d", "60507cedc577ea8ac25d2fdd", "f08792e4512d7b3acf58c197"],
    };

    public static bool Verify(int n, int index, string answer)
    {
        var clean = Regex.Replace(answer.Trim(), @"\s+", " ");
        if (clean.Length == 0) return false;
        if (n == 1) return clean.ToUpperInvariant() == new[] { "NORTH", "D4", "NORTH|D4|ANCHOR" }[index];
        if (n == 2) return clean.ToUpperInvariant() == new[] { "PINE0415", "LABGATE", "TRACK C|CAMPFIRE|BRANCH|SIGNPOST|NORTH-EAST RIDGE" }[index];
        string input = n switch
        {
            5 or 6 => clean.ToLowerInvariant(),
            7 => $"l7:{index + 1}:" + Regex.Replace(clean.ToUpperInvariant(), "[^A-Z0-9]", ""),
            8 => $"l8:{index + 1}:" + clean.ToUpperInvariant(),
            _ => throw new InvalidOperationException()
        };
        var expected = Convert.FromHexString(Checks[n][index]);
        var digest = SHA256.HashData(Encoding.UTF8.GetBytes(input));
        return CryptographicOperations.FixedTimeEquals(digest.AsSpan(0, expected.Length), expected);
    }

    // These two levels generate their puzzles per seed and already expose state flags.
    public static string? ValidateState(int n, JsonElement data, string? previous, out HashSet<string> flags)
    {
        flags = new();
        if (!data.TryGetProperty("seed", out var seed) || !seed.TryGetInt32Safe(out var value) || value < 0)
            return "Expected a non-negative integer seed.";
        if (previous != null)
        {
            using var doc = JsonDocument.Parse(previous);
            if (doc.RootElement.TryGetProperty("seed", out var old) && old.TryGetInt32Safe(out var prior) && prior != value)
                return "Seed changed during the expedition.";
        }
        if (!data.TryGetProperty("flags", out var obj) || obj.ValueKind != JsonValueKind.Object)
            return "Missing flags object.";
        foreach (var key in Ids[n])
            if (obj.TryGetProperty(key, out var flag) && flag.ValueKind == JsonValueKind.True) flags.Add(key);
        foreach (var key in Ids[n])
        {
            if (!flags.Contains(key)) continue;
            var index = Array.IndexOf(Ids[n], key);
            // Cabinet contents and photo details can be discovered in any order.
            int count = (n, key) switch
            {
                (3, "page") => 9,
                (4, "compass" or "map") => 6,
                _ => index
            };
            if (!Ids[n].Take(count).All(flags.Contains)) return $"Missing earlier checkpoint for {key}.";
        }
        return null;
    }

    private static bool TryGetInt32Safe(this JsonElement e, out int v)
    {
        v = 0;
        return e.ValueKind == JsonValueKind.Number && e.TryGetInt32(out v);
    }
}
