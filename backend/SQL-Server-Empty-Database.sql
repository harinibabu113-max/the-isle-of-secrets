CREATE TABLE [GameSessions] (
    [GameSessionId] uniqueidentifier NOT NULL,
    [SelectedCharacter] nvarchar(20) NULL,
    [CurrentLevel] int NOT NULL,
    [IsIntroCompleted] bit NOT NULL,
    [IsGameCompleted] bit NOT NULL,
    [StartedAt] datetime2 NOT NULL,
    [LastSavedAt] datetime2 NOT NULL,
    [CompletedAt] datetime2 NULL,
    CONSTRAINT [PK_GameSessions] PRIMARY KEY ([GameSessionId])
);
GO


CREATE TABLE [Evidences] (
    [EvidenceId] int NOT NULL IDENTITY,
    [GameSessionId] uniqueidentifier NOT NULL,
    [LevelNumber] int NOT NULL,
    [EvidenceName] nvarchar(150) NOT NULL,
    [Description] nvarchar(max) NULL,
    [DiscoveredAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Evidences] PRIMARY KEY ([EvidenceId]),
    CONSTRAINT [FK_Evidences_GameSessions_GameSessionId] FOREIGN KEY ([GameSessionId]) REFERENCES [GameSessions] ([GameSessionId]) ON DELETE CASCADE
);
GO


CREATE TABLE [Inventories] (
    [InventoryId] int NOT NULL IDENTITY,
    [GameSessionId] uniqueidentifier NOT NULL,
    [LevelNumber] int NOT NULL,
    [ItemName] nvarchar(100) NOT NULL,
    [IsUsed] bit NOT NULL,
    [CollectedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Inventories] PRIMARY KEY ([InventoryId]),
    CONSTRAINT [FK_Inventories_GameSessions_GameSessionId] FOREIGN KEY ([GameSessionId]) REFERENCES [GameSessions] ([GameSessionId]) ON DELETE CASCADE
);
GO


CREATE TABLE [LevelProgresses] (
    [LevelProgressId] int NOT NULL IDENTITY,
    [GameSessionId] uniqueidentifier NOT NULL,
    [LevelNumber] int NOT NULL,
    [IsUnlocked] bit NOT NULL,
    [IsCompleted] bit NOT NULL,
    [HintsUsed] int NOT NULL,
    [Attempts] int NOT NULL,
    [CheckpointData] nvarchar(max) NULL,
    [CompletedAt] datetime2 NULL,
    CONSTRAINT [PK_LevelProgresses] PRIMARY KEY ([LevelProgressId]),
    CONSTRAINT [FK_LevelProgresses_GameSessions_GameSessionId] FOREIGN KEY ([GameSessionId]) REFERENCES [GameSessions] ([GameSessionId]) ON DELETE CASCADE
);
GO


CREATE TABLE [PuzzleProgresses] (
    [PuzzleProgressId] int NOT NULL IDENTITY,
    [GameSessionId] uniqueidentifier NOT NULL,
    [LevelNumber] int NOT NULL,
    [PuzzleId] nvarchar(100) NOT NULL,
    [IsSolved] bit NOT NULL,
    [Attempts] int NOT NULL,
    [HintsUsed] int NOT NULL,
    [SolvedAt] datetime2 NULL,
    CONSTRAINT [PK_PuzzleProgresses] PRIMARY KEY ([PuzzleProgressId]),
    CONSTRAINT [FK_PuzzleProgresses_GameSessions_GameSessionId] FOREIGN KEY ([GameSessionId]) REFERENCES [GameSessions] ([GameSessionId]) ON DELETE CASCADE
);
GO


CREATE INDEX [IX_Evidences_GameSessionId] ON [Evidences] ([GameSessionId]);
GO


CREATE INDEX [IX_Inventories_GameSessionId] ON [Inventories] ([GameSessionId]);
GO


CREATE UNIQUE INDEX [IX_LevelProgresses_GameSessionId_LevelNumber] ON [LevelProgresses] ([GameSessionId], [LevelNumber]);
GO


CREATE UNIQUE INDEX [IX_PuzzleProgresses_GameSessionId_LevelNumber_PuzzleId] ON [PuzzleProgresses] ([GameSessionId], [LevelNumber], [PuzzleId]);
GO



